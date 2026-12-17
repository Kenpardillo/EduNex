const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const { getRolesForExistingUser } = require('../config/roleAssignments');

async function getMyApplication(req, res) {
  try {
    const [applications] = await pool.query(
      `SELECT application_id, store_name, address, city, contact_number,
              description, status, decision_note, created_at, reviewed_at
       FROM seller_applications
       WHERE user_id = ?
       ORDER BY created_at DESC, application_id DESC
       LIMIT 1`,
      [req.user.userId]
    );
    const [stores] = await pool.query(
      'SELECT store_id, store_name FROM stores WHERE owner_id = ? ORDER BY store_id',
      [req.user.userId]
    );
    const [users] = await pool.query(
      'SELECT user_id, email, role FROM users WHERE user_id = ? LIMIT 1',
      [req.user.userId]
    );
    const user = users[0];
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Your account no longer exists.',
      });
    }
    const roles = getRolesForExistingUser(user.email, user.role || 'customer');

    return res.json({
      success: true,
      data: {
        application: applications[0] || null,
        stores,
        session: {
          token: jwt.sign(
            { id: user.user_id, email: user.email, role: user.role, roles },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
          ),
          role: user.role,
          roles,
        },
      },
    });
  } catch (error) {
    console.error('Seller application status error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load your seller application.',
    });
  }
}

async function createApplication(req, res) {
  const storeName = String(req.body.storeName || '').trim();
  const address = String(req.body.address || '').trim();
  const city = String(req.body.city || 'Digos City').trim();
  const contactNumber = String(req.body.contactNumber || '').trim();
  const description = String(req.body.description || '').trim();

  if (!storeName || !address) {
    return res.status(400).json({
      success: false,
      message: 'Store name and address are required.',
    });
  }

  if (storeName.length > 150 || address.length > 255 || city.length > 100 || contactNumber.length > 20) {
    return res.status(400).json({
      success: false,
      message: 'One or more application fields exceed the allowed length.',
    });
  }

  let connection;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    await connection.query(
      'SELECT user_id FROM users WHERE user_id = ? FOR UPDATE',
      [req.user.userId]
    );
    const [stores] = await connection.query(
      'SELECT store_id FROM stores WHERE owner_id = ? LIMIT 1',
      [req.user.userId]
    );
    if (stores.length > 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(409).json({
        success: false,
        message: 'Your account already has a registered store.',
      });
    }

    const [pending] = await connection.query(
      `SELECT application_id
       FROM seller_applications
       WHERE user_id = ? AND status = 'pending'
       LIMIT 1`,
      [req.user.userId]
    );
    if (pending.length > 0) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(409).json({
        success: false,
        message: 'You already have a seller application awaiting review.',
      });
    }

    const [result] = await connection.query(
      `INSERT INTO seller_applications
        (user_id, store_name, address, city, contact_number, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.userId,
        storeName,
        address,
        city || 'Digos City',
        contactNumber || null,
        description || null,
      ]
    );
    await connection.commit();
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      data: {
        application_id: result.insertId,
        store_name: storeName,
        status: 'pending',
      },
    });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }
    console.error('Seller application submission error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to submit your seller application.',
    });
  } finally {
    if (connection) connection.release();
  }
}

async function listApplications(req, res) {
  try {
    const [applications] = await pool.query(
      `SELECT
        sa.application_id,
        sa.user_id,
        u.full_name AS applicant_name,
        u.email AS applicant_email,
        sa.store_name,
        sa.address,
        sa.city,
        sa.contact_number,
        sa.description,
        sa.status,
        sa.decision_note,
        sa.created_at,
        sa.reviewed_at,
        reviewer.full_name AS reviewer_name
      FROM seller_applications sa
      JOIN users u ON u.user_id = sa.user_id
      LEFT JOIN users reviewer ON reviewer.user_id = sa.reviewed_by
      ORDER BY (sa.status = 'pending') DESC, sa.created_at DESC, sa.application_id DESC`
    );

    return res.json({ success: true, data: applications });
  } catch (error) {
    console.error('Seller application list error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to load seller applications.',
    });
  }
}

async function reviewApplication(req, res) {
  const applicationId = Number(req.params.applicationId);
  const status = req.body.status;
  const decisionNote = String(req.body.decisionNote || '').trim();

  if (!Number.isInteger(applicationId) || applicationId < 1) {
    return res.status(400).json({
      success: false,
      message: 'A valid application ID is required.',
    });
  }
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Decision must be approved or rejected.',
    });
  }
  if (decisionNote.length > 2000) {
    return res.status(400).json({
      success: false,
      message: 'Decision notes must be 2000 characters or fewer.',
    });
  }

  let connection;
  let transactionStarted = false;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [applications] = await connection.query(
      `SELECT sa.*, u.role AS applicant_role
       FROM seller_applications sa
       JOIN users u ON u.user_id = sa.user_id
       WHERE sa.application_id = ?
       FOR UPDATE`,
      [applicationId]
    );
    const application = applications[0];
    if (!application) {
      await connection.rollback();
      transactionStarted = false;
      return res.status(404).json({
        success: false,
        message: 'Seller application not found.',
      });
    }
    if (application.status !== 'pending') {
      await connection.rollback();
      transactionStarted = false;
      return res.status(409).json({
        success: false,
        message: 'This application has already been reviewed.',
      });
    }

    if (status === 'approved') {
      const [existingStores] = await connection.query(
        'SELECT store_id FROM stores WHERE owner_id = ? LIMIT 1',
        [application.user_id]
      );
      if (existingStores.length > 0) {
        await connection.rollback();
        transactionStarted = false;
        return res.status(409).json({
          success: false,
          message: 'This applicant already has a registered store.',
        });
      }

      await connection.query(
        `INSERT INTO stores
          (owner_id, store_name, description, address, city, contact_number)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          application.user_id,
          application.store_name,
          application.description,
          application.address,
          application.city,
          application.contact_number,
        ]
      );

      if (application.applicant_role !== 'admin') {
        await connection.query(
          "UPDATE users SET role = 'seller' WHERE user_id = ?",
          [application.user_id]
        );
      }
    }

    await connection.query(
      `UPDATE seller_applications
       SET status = ?, decision_note = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
       WHERE application_id = ?`,
      [status, decisionNote || null, req.user.userId, applicationId]
    );
    await connection.commit();
    transactionStarted = false;

    return res.json({
      success: true,
      data: {
        application_id: applicationId,
        status,
      },
    });
  } catch (error) {
    if (connection && transactionStarted) {
      await connection.rollback();
    }
    console.error('Seller application review error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Unable to process this seller application.',
    });
  } finally {
    if (connection) connection.release();
  }
}

module.exports = {
  createApplication,
  getMyApplication,
  listApplications,
  reviewApplication,
};
