const linkClass = "underline underline-offset-4 transition-colors duration-200 hover:text-highlight";

/** Google requires this wording when the reCAPTCHA badge is hidden */
const RecaptchaNotice = () => (
  <p className="text-center text-[0.8rem] text-muted-foreground">
    This site is protected by reCAPTCHA and the Google{" "}
    <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer" className={linkClass}>
      Privacy Policy
    </a>{" "}
    and{" "}
    <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer" className={linkClass}>
      Terms of Service
    </a>{" "}
    apply.
  </p>
);

export default RecaptchaNotice;
