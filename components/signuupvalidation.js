import * as yup from "yup";

export const signupValidation = yup.object({
  email: yup.string().email().required(),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter.")
    .matches(/[a-z]/, "Password must contain at least one lowercase letter.")
    .matches(/\d/, "Password must contain at least one number.")
    .matches(
      /[!@#$%^&*]/,
      "Password must contain at least one special character.",
    )
    .required("Password is required"),
  fullname: yup
    .string()
    .min(5, "Username must be at least 3 characters")
    .max(36, "Username must not be more than 36 characters")
    .required("Username is required"),
  staffid: yup.string()
  .min(2,"staff number must be at least 2 characters")
  .max(5,"staff number must not be more than 14 characters")
  .required("Phone number is required"),
});
