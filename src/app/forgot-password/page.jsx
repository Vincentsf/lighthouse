"use client";

import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="modal-overlay">
      <div className="modal">
        <header>
          <h2>Reset Password</h2>
          <Link className="close-btn" href="/" aria-label="Back to home">
            x
          </Link>
        </header>
        <div className="form-grid">
          <label className="field">
            Email or Mobile Number
            <input type="text" placeholder="Enter email or mobile number" />
          </label>
          <label className="field">
            Date of Birth
            <input type="date" />
          </label>
          <label className="field">
            Captcha Code
            <input type="text" placeholder="Enter captcha code" />
          </label>
        </div>
        <div className="modal-actions">
          <Link className="ghost-btn" href="/">
            Cancel
          </Link>
          <button className="primary-btn" type="button">
            Continue
          </button>
        </div>
        <div className="modal-footer">
          <Link href="/">Back to login</Link>
          <span />
        </div>
      </div>
    </div>
  );
}
