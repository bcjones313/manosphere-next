export type AppRole =
  | "READER"
  | "MEMBER"
  | "CONTRIBUTOR"
  | "EDITOR"
  | "ADMIN";

const roleRank: Record<AppRole, number> = {
  READER: 1,
  MEMBER: 2,
  CONTRIBUTOR: 3,
  EDITOR: 4,
  ADMIN: 5,
};

export function hasRole(
  currentRole: AppRole,
  requiredRole: AppRole
) {
  return roleRank[currentRole] >= roleRank[requiredRole];
}

export function isMember(role: AppRole) {
  return hasRole(role, "MEMBER");
}

export function canContribute(role: AppRole) {
  return hasRole(role, "CONTRIBUTOR");
}

export function canEdit(role: AppRole) {
  return hasRole(role, "EDITOR");
}

export function isAdmin(role: AppRole) {
  return role === "ADMIN";
}