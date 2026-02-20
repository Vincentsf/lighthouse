"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import {
  isEmailAlreadyRegistered,
  isPhoneAlreadyRegistered,
  isUsernameAlreadyRegistered,
  registerStudentAccount
} from "@/data/students";
import { degreeOptions, specializationOptionsByDegree } from "@/data/academic-options";

const examOptions = ["UPSC", "SSC", "TGPSC", "APPSC"];
const idOptions = ["Aadhar ID", "PAN", "Driving License", "Passport"];
const idValidationRules = {
  "Aadhar ID": {
    maxLength: 12,
    normalize: (value) => value.replace(/\D/g, ""),
    isValid: (value) => /^[2-9]\d{11}$/.test(value),
    helper: "Aadhar ID must be 12 digits and should start with 2-9."
  },
  PAN: {
    maxLength: 10,
    normalize: (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
    isValid: (value) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value),
    helper: "PAN must be in format ABCDE1234F."
  },
  "Driving License": {
    maxLength: 15,
    normalize: (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
    isValid: (value) => /^[A-Z]{2}\d{2}\d{11}$/.test(value),
    helper: "Driving License must be in format SSRR########### (15 characters)."
  },
  Passport: {
    maxLength: 8,
    normalize: (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
    isValid: (value) => /^[A-Z][0-9]{7}$/.test(value),
    helper: "Passport must be in format A1234567."
  }
};
const examRouteByCode = {
  UPSC: "/exam-courses/upsc",
  SSC: "/exam-courses/ssc",
  TGPSC: "/exam-courses/tgpsc",
  APPSC: "/exam-courses/appsc"
};

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState("details");
  const [selectedExam, setSelectedExam] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fullName, setFullName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [dob, setDob] = useState("");
  const [degreeBackground, setDegreeBackground] = useState("");
  const [specificDegree, setSpecificDegree] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [universityName, setUniversityName] = useState("");
  const [cgpaPercentage, setCgpaPercentage] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [attempts, setAttempts] = useState("");
  const [idProof, setIdProof] = useState("");
  const [idProofDetails, setIdProofDetails] = useState("");
  const [idProofError, setIdProofError] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [mobileOtp, setMobileOtp] = useState("");
  const [generatedEmailOtp, setGeneratedEmailOtp] = useState("");
  const [generatedMobileOtp, setGeneratedMobileOtp] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpError, setOtpError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const emailAlreadyRegistered = useMemo(() => isEmailAlreadyRegistered(email), [email]);
  const phoneAlreadyRegistered = useMemo(() => isPhoneAlreadyRegistered(phone), [phone]);
  const usernameAlreadyRegistered = useMemo(
    () => (step === "credentials" ? isUsernameAlreadyRegistered(username) : false),
    [step, username]
  );

  const fullNameRef = useRef(null);
  const fatherNameRef = useRef(null);
  const motherNameRef = useRef(null);
  const dobRef = useRef(null);
  const degreeRef = useRef(null);
  const specificDegreeRef = useRef(null);
  const cgpaPercentageRef = useRef(null);
  const specializationRef = useRef(null);
  const universityNameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const examRef = useRef(null);
  const attemptsRef = useRef(null);
  const idProofRef = useRef(null);
  const idDetailsRef = useRef(null);
  const termsRef = useRef(null);
  const continueRef = useRef(null);
  const otpEmailRef = useRef(null);
  const otpMobileRef = useRef(null);
  const otpVerifyRef = useRef(null);
  const usernameRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const createAccountRef = useRef(null);

  const focusNextOnEnter = (event, nextRef) => {
    if (event.key !== "Enter") {
      return;
    }

    event.preventDefault();
    nextRef.current?.focus();
  };

  const isOtherDegreeBackground = degreeBackground === "Others";
  const requiresSpecialization = Boolean(degreeBackground) && !isOtherDegreeBackground;

  const canProceedToOtp =
    acceptedTerms &&
    selectedExam &&
    fullName.trim() &&
    fatherName.trim() &&
    motherName.trim() &&
    dob &&
    degreeBackground &&
    ((requiresSpecialization && specialization) || (isOtherDegreeBackground && specificDegree.trim())) &&
    universityName.trim() &&
    cgpaPercentage &&
    email.trim() &&
    phone.trim() &&
    idProof &&
    idProofDetails.trim() &&
    (() => {
      const rule = idValidationRules[idProof];
      if (!rule) {
        return false;
      }
      return rule.isValid(rule.normalize(idProofDetails.trim()));
    })() &&
    !emailAlreadyRegistered &&
    !phoneAlreadyRegistered;

  const handleIdProofChange = (selectedIdProof) => {
    setIdProof(selectedIdProof);
    setIdProofDetails("");
    setIdProofError("");
  };

  const handleIdProofDetailsChange = (rawValue) => {
    const rule = idValidationRules[idProof];
    if (!rule) {
      setIdProofDetails(rawValue);
      setIdProofError("");
      return;
    }

    const normalizedValue = rule.normalize(rawValue).slice(0, rule.maxLength);
    setIdProofDetails(normalizedValue);

    if (!normalizedValue) {
      setIdProofError("");
      return;
    }

    if (rule.isValid(normalizedValue)) {
      setIdProofError("");
      return;
    }

    setIdProofError(rule.helper);
  };

  const handleProceedToOtp = () => {
    const rule = idValidationRules[idProof];
    const normalizedIdProofDetails = rule ? rule.normalize(idProofDetails.trim()) : "";

    if (!rule || !rule.isValid(normalizedIdProofDetails)) {
      setIdProofError(rule?.helper ?? "Please select a valid ID proof type and enter a valid ID number.");
      return;
    }

    if (!canProceedToOtp) {
      return;
    }

    const nextEmailOtp = String(Math.floor(100000 + Math.random() * 900000));
    const nextMobileOtp = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedEmailOtp(nextEmailOtp);
    setGeneratedMobileOtp(nextMobileOtp);
    setEmailOtp("");
    setMobileOtp("");
    setOtpError("");
    setStep("otp");
  };

  const handleVerifyOtp = () => {
    if (!emailOtp.trim() || !mobileOtp.trim()) {
      setOtpError("Please enter both OTPs.");
      return;
    }

    if (emailOtp.trim() !== generatedEmailOtp || mobileOtp.trim() !== generatedMobileOtp) {
      setOtpError("Invalid OTP. Please enter the correct OTP sent to your email and mobile.");
      return;
    }

    setOtpError("");
    setStep("credentials");
    usernameRef.current?.focus();
  };

  const handleCreateAccount = () => {
    if (!username.trim() || !password || !confirmPassword) {
      setSubmitError("Please enter username and password.");
      return;
    }

    if (password !== confirmPassword) {
      setSubmitError("Passwords do not match.");
      return;
    }

    if (usernameAlreadyRegistered) {
      setSubmitError("This username is already registered.");
      return;
    }

    const result = registerStudentAccount({
      username,
      password,
      fullName,
      fatherName,
      motherName,
      dob,
      email,
      phone,
      examCode: selectedExam,
      degreeBackground,
      specificDegree,
      specialization,
      universityName,
      cgpaPercentage,
      attempts,
      idProof,
      idProofDetails
    });

    if (!result.ok) {
      setSubmitError(result.error ?? "Unable to create account.");
      return;
    }

    window.localStorage.setItem("aias_session_role", "student");
    window.localStorage.setItem("aias_session_student", result.student.username);
    const queryParams = new URLSearchParams(window.location.search);
    const redirectAfterRegister = queryParams.get("redirect");
    const selectedCourseFromQuery = queryParams.get("course");
    const selectedFeeFromQuery = queryParams.get("fee");
    const selectedExamFromQuery = queryParams.get("exam");

    if (redirectAfterRegister === "payment" && selectedCourseFromQuery && selectedFeeFromQuery) {
      router.push(
        `/payment?student=${encodeURIComponent(result.student.username)}&course=${encodeURIComponent(
          selectedCourseFromQuery
        )}&fee=${encodeURIComponent(selectedFeeFromQuery)}&exam=${encodeURIComponent(selectedExamFromQuery ?? selectedExam)}`
      );
      return;
    }

    router.push(examRouteByCode[selectedExam] ?? "/");
  };

  return (
    <div className="modal-overlay register-overlay">
      <div className="modal modal-login-epic modal-register-epic">
        <div className="roman-scene register-scene">
          <div className="roman-caption">
            <p>Legion Register</p>
            <h3>Complete your registration details on the portal cart.</h3>
          </div>
          <div className="login-cart register-cart">
            <span className="cart-deck" aria-hidden />
            <span className="cart-wheel cart-wheel-left" aria-hidden />
            <span className="cart-wheel cart-wheel-right" aria-hidden />
            <div className="login-form-panel register-form-panel">
              <header>
                <h2>Student Registration</h2>
                <Link className="close-btn" href="/" aria-label="Back to home">
                  x
                </Link>
              </header>
              {step === "details" && (
                <>
                  <p className="register-step-note">Step 1 of 3: Enter your registration details.</p>
                  <div className="form-grid">
                    <label className="field">
                      Full Name (as per matriculation)
                      <input
                        ref={fullNameRef}
                        type="text"
                        placeholder="Full name"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, fatherNameRef)}
                      />
                    </label>
                    <label className="field">
                      Father&apos;s Name
                      <input
                        ref={fatherNameRef}
                        type="text"
                        placeholder="Father's name"
                        value={fatherName}
                        onChange={(event) => setFatherName(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, motherNameRef)}
                      />
                    </label>
                    <label className="field">
                      Mother&apos;s Name
                      <input
                        ref={motherNameRef}
                        type="text"
                        placeholder="Mother's name"
                        value={motherName}
                        onChange={(event) => setMotherName(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, dobRef)}
                      />
                    </label>
                    <label className="field">
                      Date of Birth
                      <input
                        ref={dobRef}
                        type="date"
                        value={dob}
                        onChange={(event) => setDob(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, degreeRef)}
                      />
                    </label>
                    <label className="field">
                      Degree Background
                      <select
                        ref={degreeRef}
                        value={degreeBackground}
                        onChange={(event) => {
                          const nextDegreeBackground = event.target.value;
                          setDegreeBackground(nextDegreeBackground);
                          setSpecialization("");
                          if (nextDegreeBackground !== "Others") {
                            setSpecificDegree("");
                          }
                        }}
                        onKeyDown={(event) =>
                          focusNextOnEnter(event, degreeBackground === "Others" ? specificDegreeRef : specializationRef)
                        }
                      >
                        <option value="">Select degree</option>
                        {degreeOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                    {degreeBackground === "Others" && (
                      <label className="field">
                        Specific Passing-Out Degree
                        <input
                          ref={specificDegreeRef}
                          type="text"
                          placeholder="Enter your specific degree name"
                          value={specificDegree}
                          onChange={(event) => setSpecificDegree(event.target.value)}
                          onKeyDown={(event) => focusNextOnEnter(event, universityNameRef)}
                        />
                      </label>
                    )}
                    {requiresSpecialization && (
                      <label className="field">
                        Specialization
                        <select
                          ref={specializationRef}
                          value={specialization}
                          onChange={(event) => setSpecialization(event.target.value)}
                          onKeyDown={(event) => focusNextOnEnter(event, universityNameRef)}
                        >
                          <option value="">Select specialization</option>
                          {(specializationOptionsByDegree[degreeBackground] || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {degreeBackground && (
                      <label className="field">
                        University Name
                        <input
                          ref={universityNameRef}
                          type="text"
                          placeholder="Enter university name"
                          value={universityName}
                          onChange={(event) => setUniversityName(event.target.value)}
                          onKeyDown={(event) => focusNextOnEnter(event, cgpaPercentageRef)}
                        />
                      </label>
                    )}
                    {degreeBackground && (
                      <label className="field">
                        CGPA / Percentage
                        <input
                          ref={cgpaPercentageRef}
                          type="number"
                          step="0.01"
                          min="0"
                          max="10"
                          placeholder="Enter CGPA or percentage"
                          value={cgpaPercentage}
                          onChange={(event) => setCgpaPercentage(event.target.value)}
                          onKeyDown={(event) => focusNextOnEnter(event, emailRef)}
                        />
                      </label>
                    )}
                    <label className="field">
                      {emailAlreadyRegistered && (
                        <span className="field-error-top">This email has already been registered.</span>
                      )}
                      Email ID
                      <input
                        ref={emailRef}
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, phoneRef)}
                      />
                    </label>
                    <label className="field">
                      {phoneAlreadyRegistered && (
                        <span className="field-error-top">This mobile number has already been registered.</span>
                      )}
                      Phone Number
                      <input
                        ref={phoneRef}
                        type="tel"
                        placeholder="Phone number"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, examRef)}
                      />
                    </label>
                    <label className="field">
                      Exam Course
                      <select
                        ref={examRef}
                        value={selectedExam}
                        onChange={(event) => setSelectedExam(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, selectedExam ? attemptsRef : idProofRef)}
                      >
                        <option value="">Select exam</option>
                        {examOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                    {selectedExam && (
                      <label className="field">
                        Number of Attempts
                        <input
                          ref={attemptsRef}
                          type="number"
                          min="0"
                          placeholder="Attempts so far"
                          value={attempts}
                          onChange={(event) => setAttempts(event.target.value)}
                          onKeyDown={(event) => focusNextOnEnter(event, idProofRef)}
                        />
                      </label>
                    )}
                    <label className="field">
                      ID Proof
                      <select
                        ref={idProofRef}
                        value={idProof}
                        onChange={(event) => handleIdProofChange(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, idDetailsRef)}
                      >
                        <option value="">Select ID proof</option>
                        {idOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      {idProofError && <span className="field-error-top">{idProofError}</span>}
                      ID Proof Details
                      <input
                        ref={idDetailsRef}
                        type="text"
                        placeholder={idProof ? `Enter ${idProof} number` : "Enter ID proof number"}
                        value={idProofDetails}
                        onChange={(event) => handleIdProofDetailsChange(event.target.value)}
                        maxLength={idValidationRules[idProof]?.maxLength ?? undefined}
                        onKeyDown={(event) => focusNextOnEnter(event, termsRef)}
                      />
                    </label>
                    <label className="field checkbox-field">
                      <input
                        ref={termsRef}
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(event) => setAcceptedTerms(event.target.checked)}
                        onKeyDown={(event) => focusNextOnEnter(event, continueRef)}
                      />
                      <span>I accept the terms and conditions</span>
                    </label>
                  </div>
                  <div className="modal-actions">
                    <Link className="ghost-btn" href="/">
                      Cancel
                    </Link>
                    <button
                      className="primary-btn"
                      type="button"
                      disabled={!canProceedToOtp}
                      ref={continueRef}
                      onClick={handleProceedToOtp}
                    >
                      Submit & Send OTP
                    </button>
                  </div>
                </>
              )}

              {step === "otp" && (
                <>
                  <p className="register-step-note">
                    Step 2 of 3: Enter OTP sent to your email and mobile number.
                  </p>
                  <p className="register-otp-help">
                    Demo OTPs: Email <strong>{generatedEmailOtp}</strong>, Mobile{" "}
                    <strong>{generatedMobileOtp}</strong>
                  </p>
                  <div className="form-grid">
                    <label className="field">
                      Email OTP
                      <input
                        ref={otpEmailRef}
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter email OTP"
                        value={emailOtp}
                        onChange={(event) => setEmailOtp(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, otpMobileRef)}
                      />
                    </label>
                    <label className="field">
                      Mobile OTP
                      <input
                        ref={otpMobileRef}
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter mobile OTP"
                        value={mobileOtp}
                        onChange={(event) => setMobileOtp(event.target.value)}
                        onKeyDown={(event) => focusNextOnEnter(event, otpVerifyRef)}
                      />
                    </label>
                  </div>
                  {otpError && (
                    <p className="login-error" role="alert" aria-live="assertive">
                      {otpError}
                    </p>
                  )}
                  <div className="modal-actions">
                    <button className="ghost-btn" type="button" onClick={() => setStep("details")}>
                      Back
                    </button>
                    <button
                      className="primary-btn"
                      type="button"
                      ref={otpVerifyRef}
                      onClick={handleVerifyOtp}
                    >
                      Verify OTP
                    </button>
                  </div>
                </>
              )}

              {step === "credentials" && (
                <>
                  <p className="register-step-note">
                    Step 3 of 3: Create your username and password for future login.
                  </p>
                  <div className="form-grid">
                    <label className="field">
                      Username
                      <input
                        ref={usernameRef}
                        type="text"
                        placeholder="Choose username"
                        value={username}
                        onChange={(event) => {
                          setUsername(event.target.value);
                          setSubmitError("");
                        }}
                        onKeyDown={(event) => focusNextOnEnter(event, passwordRef)}
                      />
                      {usernameAlreadyRegistered && (
                        <span className="field-error-bottom">This username is already registered.</span>
                      )}
                    </label>
                    <label className="field">
                      Password
                      <input
                        ref={passwordRef}
                        type="password"
                        placeholder="Choose password"
                        value={password}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          setSubmitError("");
                        }}
                        onKeyDown={(event) => focusNextOnEnter(event, confirmPasswordRef)}
                      />
                    </label>
                    <label className="field">
                      Confirm Password
                      <input
                        ref={confirmPasswordRef}
                        type="password"
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(event) => {
                          setConfirmPassword(event.target.value);
                          setSubmitError("");
                        }}
                        onKeyDown={(event) => focusNextOnEnter(event, createAccountRef)}
                      />
                    </label>
                  </div>
                  {submitError && (
                    <p className="login-error" role="alert" aria-live="assertive">
                      {submitError}
                    </p>
                  )}
                  <div className="modal-actions">
                    <button className="ghost-btn" type="button" onClick={() => setStep("otp")}>
                      Back
                    </button>
                    <button
                      className="primary-btn"
                      type="button"
                      ref={createAccountRef}
                      disabled={!username.trim() || !password || !confirmPassword || usernameAlreadyRegistered}
                      onClick={handleCreateAccount}
                    >
                      Create Account
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
