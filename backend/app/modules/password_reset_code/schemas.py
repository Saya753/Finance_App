from pydantic import BaseModel, EmailStr,Field, constr

# ---------- Forgot Password ----------
class ForgotPasswordRequest(BaseModel):
    email: EmailStr

# ---------- Reset Password ----------
class ResetPasswordRequest(BaseModel):
    email: EmailStr
    code: str = Field(..., min_length=6, max_length=6)
    new_password: str = Field(..., min_length=8)
    confirm_new_password: str = Field(..., min_length=8)

    def validate_passwords(self):
        if self.new_password != self.confirm_new_password:
            raise ValueError("Passwords do not match")