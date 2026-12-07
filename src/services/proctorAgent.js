/**
 * Launches the native proctor agent (PA0311) on the candidate's laptop.
 *
 * The installer registers the ievalx:// protocol → launch-agent-ievalx.vbs,
 * which starts the agent hidden in the background with this token.
 * The agent then binds itself to this candidate's live proctor session.
 *
 * Must be called from a user click (browsers block protocol launches otherwise).
 */
const TOKEN_KEY = 'ievalx_token';

export function launchProctorAgent() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      console.warn('[ProctorAgent] no token — agent not launched');
      return false;
    }
    const a = document.createElement('a');
    a.href = `ievalx://start?token=${encodeURIComponent(token)}`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    console.log('[ProctorAgent] launch requested');
    return true;
  } catch (err) {
    console.warn('[ProctorAgent] launch failed:', err);
    return false;
  }
}

export default launchProctorAgent;