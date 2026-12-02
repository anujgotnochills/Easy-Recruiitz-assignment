export function adminPassword() {
  const password = process.env.RECRUITMENT_ADMIN_PASSWORD;
  return password && password.length >= 16 ? password : undefined;
}

export function isRecruitmentDemo() {
  return process.env.NODE_ENV === 'development' && !process.env.RECRUITMENT_ADMIN_PASSWORD;
}

export function recruitmentEnabled() {
  return Boolean(adminPassword()) || isRecruitmentDemo();
}
