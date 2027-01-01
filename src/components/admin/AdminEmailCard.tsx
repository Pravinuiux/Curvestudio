import { AlertCircle, CheckCircle2, Mail, RefreshCw, Send } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { auth } from '../../lib/firebase.ts';

interface EmailStatus {
  configured: boolean;
  recipient: string;
  fromAddress: string;
  usingSandboxSender: boolean;
}

export function AdminEmailCard() {
  const [status, setStatus] = useState<EmailStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );

  const loadStatus = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/admin/email-status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        throw new Error('Unable to check email delivery settings.');
      }
      const data = (await res.json()) as EmailStatus;
      setStatus(data);
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to check email settings.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleSendTest = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setSending(true);
    setFeedback(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/admin/email-test', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setFeedback({
          kind: 'error',
          text: data?.error || 'Could not send test email.',
        });
        return;
      }
      setFeedback({
        kind: 'success',
        text: data.message || 'Test email sent successfully.',
      });
    } catch {
      setFeedback({
        kind: 'error',
        text: 'Network error while sending test email.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface-primary p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF5500]/40 bg-[#FF5500]/10 text-[#FF5500]">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-text-primary">
              Enquiry Email Delivery (Resend)
            </h2>
            <p className="mt-0.5 text-xs text-text-secondary">
              Contact and website purchase enquiries are automatically forwarded to your studio inbox.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadStatus()}
            className="btn-outline min-h-[38px] px-3 text-xs"
            aria-label="Refresh email delivery status"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            disabled={sending || loading || !status?.configured}
            onClick={() => void handleSendTest()}
            className="btn-primary min-h-[38px] px-4 text-xs disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {sending ? 'Sending...' : 'Send test email'}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-16 animate-pulse rounded-xl border border-border-subtle bg-bg-secondary" />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
              Resend API Key
            </p>
            <p className="mt-1 font-display text-sm font-semibold text-text-primary">
              {status?.configured ? (
                <span className="text-[#FF5500]">Configured on server</span>
              ) : (
                <span>Waiting for secret</span>
              )}
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
              Recipient Inbox
            </p>
            <p className="mt-1 truncate font-mono text-xs font-medium text-text-primary">
              {status?.recipient || 'curvestudiotech@gmail.com'}
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-bg-secondary p-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-text-muted">
              Sender Address
            </p>
            <p className="mt-1 truncate font-mono text-xs font-medium text-text-primary">
              {status?.fromAddress || 'Curve Studio <onboarding@resend.dev>'}
            </p>
          </div>
        </div>
      )}

      {!loading && status && !status.configured && (
        <div className="rounded-xl border border-[#FF5500]/40 bg-[#FF5500]/10 p-4 text-xs leading-relaxed text-text-primary">
          <p className="font-display text-sm font-semibold text-[#FF5500]">
            One step left to turn on live email delivery
          </p>
          <p className="mt-1 text-text-secondary">
            Open <strong className="text-text-primary">Settings → Secrets</strong> and add{' '}
            <code className="rounded bg-bg-primary px-1.5 py-0.5 font-mono text-[11px] text-text-primary">
              RESEND_API_KEY
            </code>{' '}
            from your Resend account. Optionally add{' '}
            <code className="rounded bg-bg-primary px-1.5 py-0.5 font-mono text-[11px] text-text-primary">
              RESEND_FROM_EMAIL
            </code>{' '}
            once your domain is verified in Resend. Your key stays strictly on the server and is never entered in this panel.
          </p>
        </div>
      )}

      {!loading && status?.configured && status.usingSandboxSender && (
        <p className="text-xs leading-relaxed text-text-muted">
          Using Resend&apos;s default testing sender (<span className="font-mono text-text-primary">onboarding@resend.dev</span>). Test emails can only deliver to the email address registered on your Resend account until you verify your domain and set{' '}
          <span className="font-mono text-text-primary">RESEND_FROM_EMAIL</span> in Settings → Secrets.
        </p>
      )}

      {feedback && (
        <div
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${
            feedback.kind === 'success'
              ? 'border-border-default bg-bg-secondary text-text-primary'
              : 'border-[#FF5500] bg-[#FF5500]/10 text-text-primary'
          }`}
        >
          {feedback.kind === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5500]" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5500]" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </section>
  );
}
