// Native policies only. This laboratory list proves the mechanism, not corpus coverage.
module.exports={
  passwordPolicy:'length(15) and maxLength(128) and notUsername(undefined) and notEmail(undefined) and passwordBlacklist(lab.txt) and hashAlgorithm(argon2)',
  actionTokenGeneratedByUserLifespan:900,
  verifyEmail:true,registrationAllowed:false,resetPasswordAllowed:false,
};
