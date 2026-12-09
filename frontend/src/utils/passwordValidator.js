const validatePassword = (password) => {
  return {
    hasMinimumLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialCharacter: /[^A-Za-z0-9\s]/.test(password),
    hasNoSpaces: !/\s/.test(password)
  };
};

export default validatePassword;