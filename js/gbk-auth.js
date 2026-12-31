/* Shared by every sign-in form: clear messages, "send again", and Show/Hide on password boxes. */
const GBK_CHECK_EMAIL = "Check your email and tap the link to confirm your account. Look in spam too. No email? You may already have an account: try signing in, or tap Forgot password.";

function gbkAuthText(error) {
  const code = String(error?.code || ""), msg = String(error?.message || "");
  const is = (re) => re.test(code) || re.test(msg);
  if (is(/invalid_credentials|invalid login/i)) return "That email or password is not right. Check them, or tap Forgot password.";
  if (is(/email_not_confirmed|not confirmed/i)) return "Please confirm your email first. Tap \"Send my confirmation email again\" if you did not get it.";
  if (is(/user_already_exists|already registered/i)) return "You already have an account with this email. Please sign in.";
  if (is(/not_authorized|not authorized|sending .*email|email_provider/i)) return "We could not send the email right now. Please try again later, or contact us.";
  if (is(/rate|too many|security purposes/i)) return "Too many tries. Please wait a while and try again.";
  if (is(/weak_password|password should/i)) return "Please choose a longer or stronger password.";
  if (is(/invalid.*email|email.*invalid|validate email/i)) return "Please check your email address.";
  if (is(/same_password|different from the old/i)) return "Please choose a password you have not used before.";
  if (is(/fetch|network/i)) return "Could not reach the server. Check your internet and try again.";
  return msg || "Something went wrong. Please try again.";
}

async function gbkResend(client, rawEmail, backTo, say) {
  const email = String(rawEmail || "").trim();
  if (!client) return say("Sign-in is not available right now. Please try again later.", "err");
  if (!email) return say("Type your email address first.", "err");
  const { error } = await client.auth.resend({ type: "signup", email, options: { emailRedirectTo: backTo } });
  say(error ? gbkAuthText(error) : "If this email still needs confirming, we have sent the link again. Check your spam folder too.", error ? "err" : "ok");
}

document.addEventListener("DOMContentLoaded", () => {
  const css = document.createElement("style");
  css.textContent = ".gbk-pw{position:relative;display:block}.gbk-pw input{padding-right:76px!important}.gbk-pw button{position:absolute;right:4px;top:50%;transform:translateY(-50%);min-height:36px;padding:4px 12px;border:0;border-radius:8px;background:#eff6ff;color:#1d4ed8;font:inherit;font-size:.86rem;font-weight:700;cursor:pointer}.gbk-pw button:focus-visible{outline:3px solid #93c5fd}.auth-help{margin-top:10px;font-size:.88rem;color:#334155}.auth-help summary{cursor:pointer;font-weight:700;color:#2563eb;padding:4px 0}.auth-help p{margin:4px 0 0}";
  document.head.append(css);
  document.querySelectorAll('input[type="password"]').forEach((input) => {
    if (input.parentElement.querySelector(".pw-toggle")) return;
    const wrap = document.createElement("span"), btn = document.createElement("button");
    wrap.className = "gbk-pw"; input.replaceWith(wrap); wrap.append(input, btn);
    btn.type = "button"; btn.textContent = "Show"; btn.setAttribute("aria-label", "Show password");
    btn.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password"; btn.textContent = show ? "Hide" : "Show";
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password"); input.focus();
    });
  });
});
