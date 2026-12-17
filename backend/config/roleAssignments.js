function parseEmailList(value) {
  return new Set(
    String(value || '')
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

function getRolesForEmail(email, fallbackRole = 'customer') {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const roles = [];

  if (parseEmailList(process.env.ADMIN_EMAILS).has(normalizedEmail)) {
    roles.push('admin');
  }
  if (parseEmailList(process.env.SELLER_EMAILS).has(normalizedEmail)) {
    roles.push('seller');
  }

  return roles.length > 0 ? roles : [fallbackRole || 'customer'];
}

function getPrimaryRole(roles) {
  if (roles.includes('admin')) return 'admin';
  if (roles.includes('seller')) return 'seller';
  return roles[0] || 'customer';
}

function getRolesForExistingUser(email, storedRole = 'customer') {
  const configuredRoles = getRolesForEmail(email, storedRole);
  return getPrimaryRole(configuredRoles) === storedRole
    ? configuredRoles
    : [storedRole || 'customer'];
}

module.exports = { getPrimaryRole, getRolesForEmail, getRolesForExistingUser };
