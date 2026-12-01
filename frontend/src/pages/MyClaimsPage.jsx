import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, CheckSquare, MessageSquare, XCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { fetchMyClaims, fetchReceivedClaims, reviewClaim } from '../services/claimService';
import { createOrGetConversation } from '../services/conversationService';
import { getApiErrorMessage } from '../services/api';
import { capitalize, formatShortDate } from '../utilities/formatters';

export default function MyClaimsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('submitted');
  const [submitted, setSubmitted] = useState([]);
  const [received, setReceived] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadClaims() {
    setLoading(true);
    try {
      const [myList, recList] = await Promise.all([fetchMyClaims(), fetchReceivedClaims()]);
      setSubmitted(myList);
      setReceived(recList);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClaims();
  }, []);

  async function handleReview(claimId, status) {
    setError('');
    setNotice('');
    try {
      const res = await reviewClaim(claimId, { status });
      setNotice(res.message);
      await loadClaims();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function openChat(itemId, recipientId) {
    try {
      const conv = await createOrGetConversation({ item_id: itemId, recipient_id: recipientId });
      navigate(`/notifications?tab=messages&conv=${conv.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  const activeList = tab === 'submitted' ? submitted : received;

  return (
    <DashboardLayout title="Claims">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">Ownership Claims</h2>
            <p className="mt-1 text-sm text-slate-600">
              Track claims you submitted and review verification answers on your reported items.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('submitted')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === 'submitted' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              Submitted ({submitted.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('received')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === 'received' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              To Review ({received.length})
            </button>
          </div>
        </div>

        <Alert message={error} />
        <Alert type="success" message={notice} />

        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
        ) : activeList.length === 0 ? (
          <div className="surface-card p-12 text-center">
            <CheckSquare className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-lg font-bold text-navy-900">
              {tab === 'submitted' ? 'No submitted claims yet' : 'No claims received yet'}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {tab === 'submitted'
                ? 'Browse found items to submit an ownership claim.'
                : 'Claims submitted by potential owners on your items will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeList.map((claim) => (
              <div key={claim.id} className="surface-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={claim.status}>{capitalize(claim.status)}</Badge>
                    <Badge tone={claim.item_type === 'lost' ? 'lost' : 'found'}>
                      {capitalize(claim.item_type)}
                    </Badge>
                    <span className="text-xs text-slate-400">
                      {formatShortDate(claim.created_at)}
                    </span>
                  </div>
                  <Link
                    to={`/items/${claim.item_id}`}
                    className="text-xs font-semibold text-brand-600 hover:text-brand-700"
                  >
                    View Item &rarr;
                  </Link>
                </div>

                <h3 className="text-base font-bold text-navy-900">{claim.item_title}</h3>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {tab === 'submitted' ? 'Your Verification Answer' : `Answer from ${claim.claimant_name}`}
                  </p>
                  <p className="mt-1 text-navy-900">{claim.verification_answer}</p>
                  {claim.reviewer_notes && (
                    <p className="mt-2 text-xs text-slate-600">
                      <strong>Reviewer Note:</strong> {claim.reviewer_notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {tab === 'received' && claim.status === 'pending' && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleReview(claim.id, 'approved')}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleReview(claim.id, 'rejected')}
                      >
                        <XCircle className="h-3.5 w-3.5 text-rose-600" />
                        Reject
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      openChat(
                        claim.item_id,
                        tab === 'submitted' ? claim.item_owner_id : claim.claimant_id
                      )
                    }
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Message {tab === 'submitted' ? claim.item_owner_name : claim.claimant_name}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
