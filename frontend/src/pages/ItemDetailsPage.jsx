import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  User,
  XCircle,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { fetchItemById, fetchItemMatches } from '../services/itemService';
import { createClaim, fetchClaimsForItem, reviewClaim } from '../services/claimService';
import { createOrGetConversation } from '../services/conversationService';
import { getApiErrorMessage } from '../services/api';
import { capitalize, formatShortDate } from '../utilities/formatters';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [item, setItem] = useState(null);
  const [userClaim, setUserClaim] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [matches, setMatches] = useState([]);
  const [itemClaims, setItemClaims] = useState([]);

  const [answer, setAnswer] = useState('');
  const [proofNotes, setProofNotes] = useState('');
  const [reviewNotes, setReviewNotes] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionAlert, setActionAlert] = useState({ type: '', message: '' });
  const [submittingClaim, setSubmittingClaim] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [detailData, matchList] = await Promise.all([
        fetchItemById(id),
        fetchItemMatches(id),
      ]);
      setItem(detailData.item);
      setUserClaim(detailData.userClaim);
      setIsOwner(detailData.isOwner);
      setMatches(matchList);

      if (detailData.isOwner || user?.role === 'admin') {
        const claimsList = await fetchClaimsForItem(id);
        setItemClaims(claimsList);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load item details.'));
    } finally {
      setLoading(false);
    }
  }, [id, user?.role]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  async function handleSubmitClaim(e) {
    e.preventDefault();
    setActionAlert({ type: '', message: '' });
    setSubmittingClaim(true);
    try {
      const res = await createClaim({
        item_id: Number(id),
        verification_answer: answer,
        proof_notes: proofNotes,
      });
      setActionAlert({ type: 'success', message: res.message });
      setAnswer('');
      setProofNotes('');
      await loadDetails();
    } catch (err) {
      setActionAlert({ type: 'error', message: getApiErrorMessage(err) });
    } finally {
      setSubmittingClaim(false);
    }
  }

  async function handleReview(claimId, decision) {
    setActionAlert({ type: '', message: '' });
    try {
      const res = await reviewClaim(claimId, {
        status: decision,
        reviewer_notes: reviewNotes[claimId] || '',
      });
      setActionAlert({ type: 'success', message: res.message });
      await loadDetails();
    } catch (err) {
      setActionAlert({ type: 'error', message: getApiErrorMessage(err) });
    }
  }

  async function handleStartChat(recipientId) {
    try {
      const conv = await createOrGetConversation({
        item_id: item.id,
        recipient_id: recipientId,
      });
      navigate(`/notifications?tab=messages&conv=${conv.id}`);
    } catch (err) {
      setActionAlert({ type: 'error', message: getApiErrorMessage(err) });
    }
  }

  const Wrapper = isAuthenticated ? DashboardLayout : PublicLayout;
  const claimsClosed = item && ['returned', 'closed'].includes(item.status);

  const content = loading ? (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12" aria-busy="true">
      <div className="surface-card h-[28rem] animate-pulse lg:col-span-7" />
      <div className="surface-card h-72 animate-pulse lg:col-span-5" />
    </div>
  ) : error || !item ? (
    <div className="mx-auto max-w-2xl space-y-4">
      <Alert message={error || 'Item not found.'} />
      <div className="flex flex-wrap gap-2">
        <Button to="/browse" variant="secondary" size="sm">
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Button>
        {error && (
          <Button variant="primary" size="sm" onClick={loadDetails}>
            Try Again
          </Button>
        )}
      </div>
    </div>
  ) : (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button to="/browse" variant="ghost" size="sm">
          <ArrowLeft className="h-4 w-4" />
          Back to Browse
        </Button>

        {(isOwner || user?.role === 'admin') && (
          <Button to={`/items/${item.id}/edit`} variant="secondary" size="sm">
            Edit This Report
          </Button>
        )}
      </div>

      <Alert type={actionAlert.type} message={actionAlert.message} />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Main Item Card */}
        <div className="space-y-6 lg:col-span-7">
          <div className="surface-card overflow-hidden">
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.title}
                className="aspect-[16/10] w-full object-cover"
                loading="eager"
                decoding="async"
              />
            ) : (
              <div className="flex aspect-[16/10] flex-col items-center justify-center gap-3 bg-gradient-to-br from-neutral-800 to-black text-neutral-300">
                <ShieldCheck className="h-9 w-9" aria-hidden="true" />
                <p className="text-sm font-semibold">No photo uploaded for this report</p>
              </div>
            )}

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={item.type === 'lost' ? 'lost' : 'found'}>
                  {capitalize(item.type)} Report
                </Badge>
                <Badge tone="neutral">{item.category_name || 'Uncategorized'}</Badge>
                <Badge tone={item.status}>{capitalize(item.status)}</Badge>
              </div>

              <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
                {item.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">
                {item.description}
              </p>

              <div className="mt-6 grid gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 text-sm sm:grid-cols-2">
                <div className="flex items-center gap-2.5 text-neutral-700">
                  <MapPin className="h-4 w-4 shrink-0 text-neutral-500" />
                  <span>{item.location}</span>
                </div>
                <div className="flex items-center gap-2.5 text-neutral-700">
                  <Calendar className="h-4 w-4 shrink-0 text-neutral-500" />
                  <span>Occurred {formatShortDate(item.date_occurred)}</span>
                </div>
                <div className="flex items-center gap-2.5 text-neutral-700">
                  <Calendar className="h-4 w-4 shrink-0 text-neutral-500" />
                  <span>Reported {formatShortDate(item.created_at)}</span>
                </div>
                <div className="flex items-center gap-2.5 text-neutral-700 sm:col-span-2">
                  <User className="h-4 w-4 shrink-0 text-neutral-500" />
                  <span>
                    Reported by <strong>{item.reporter_name}</strong> ({capitalize(item.reporter_role)})
                    {item.reporter_department ? ` · ${item.reporter_department}` : ''}
                  </span>
                </div>
              </div>

              {isAuthenticated && !isOwner && (
                <div className="mt-5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleStartChat(item.user_id)}
                  >
                    <MessageSquare className="h-4 w-4" />
                    Message Reporter
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Claim Submission or Owner Review Panel */}
          {!isAuthenticated ? (
            claimsClosed ? (
              <div className="surface-card p-6">
                <h2 className="text-base font-bold text-neutral-900">Claims are closed</h2>
                <p className="mt-1 text-sm text-neutral-600">
                  This item has already been returned or its report has been closed.
                </p>
              </div>
            ) : (
              <div className="surface-card p-6">
                <h2 className="text-base font-bold text-neutral-900">Think this belongs to you?</h2>
                <p className="mt-1 text-sm text-neutral-600">
                  Sign in to answer the verification question and submit an ownership claim.
                </p>
                <Button to="/login" variant="primary" size="sm" className="mt-4">
                  Sign In to Claim
                </Button>
              </div>
            )
          ) : isOwner || user?.role === 'admin' ? (
            <div className="surface-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-neutral-900">
                  Ownership Claims ({itemClaims.length})
                </h2>
                <Badge tone="neutral">Private Verification</Badge>
              </div>

              {itemClaims.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  No ownership claims submitted yet for this report.
                </p>
              ) : (
                <div className="space-y-4">
                  {itemClaims.map((claim) => (
                    <div
                      key={claim.id}
                      className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-neutral-900">{claim.claimant_name}</p>
                          <p className="text-xs text-neutral-500">{claim.claimant_email}</p>
                        </div>
                        <Badge tone={claim.status}>{capitalize(claim.status)}</Badge>
                      </div>

                      <div className="rounded-xl border border-neutral-200 bg-white p-3 text-sm">
                        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                          Verification Answer
                        </p>
                        <p className="mt-1 text-neutral-900">{claim.verification_answer}</p>
                        {claim.proof_notes && (
                          <p className="mt-2 text-xs text-neutral-600">
                            <strong>Proof notes:</strong> {claim.proof_notes}
                          </p>
                        )}
                      </div>

                      {claim.status === 'pending' && (
                        <div className="space-y-2.5">
                          <input
                            type="text"
                            placeholder="Optional reviewer note (pickup desk, rejection reason...)"
                            value={reviewNotes[claim.id] || ''}
                            onChange={(e) =>
                              setReviewNotes((p) => ({ ...p, [claim.id]: e.target.value }))
                            }
                            className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-900"
                          />
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleReview(claim.id, 'approved')}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve Claim
                            </Button>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleReview(claim.id, 'rejected')}
                            >
                              <XCircle className="h-3.5 w-3.5 text-neutral-600" />
                              Reject
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStartChat(claim.claimant_id)}
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                              Message Claimant
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : userClaim ? (
            <div className="surface-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-neutral-900">Your Claim Status</h2>
                <Badge tone={userClaim.status}>{capitalize(userClaim.status)}</Badge>
              </div>
              <p className="text-sm text-neutral-600">
                <strong>Your verification answer:</strong> {userClaim.verification_answer}
              </p>
              {userClaim.reviewer_notes && (
                <p className="text-sm text-neutral-900">
                  <strong>Reviewer note:</strong> {userClaim.reviewer_notes}
                </p>
              )}
            </div>
          ) : claimsClosed ? (
            <div className="surface-card p-6">
              <h2 className="text-base font-bold text-neutral-900">Claims are closed</h2>
              <p className="mt-1 text-sm text-neutral-600">
                This item has already been returned or its report has been closed.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitClaim} className="surface-card p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-neutral-700" />
                <h2 className="text-lg font-bold text-neutral-900">Submit Ownership Claim</h2>
              </div>

              {item.verification_question && (
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-sm">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Finder&apos;s Verification Question
                  </p>
                  <p className="mt-1 font-semibold text-neutral-900">{item.verification_question}</p>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Your Verification Answer
                </label>
                <textarea
                  rows={3}
                  required
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Provide specific details only the owner would know..."
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-neutral-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Additional Proof Notes (Optional)
                </label>
                <input
                  type="text"
                  value={proofNotes}
                  onChange={(e) => setProofNotes(e.target.value)}
                  placeholder="Receipt, serial number hint, distinctive scratch..."
                  className="mt-1.5 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-900 focus:border-neutral-500 focus:bg-white focus:outline-none"
                />
              </div>

              <Button type="submit" variant="primary" disabled={submittingClaim}>
                {submittingClaim ? 'Submitting...' : 'Submit Claim for Review'}
              </Button>
            </form>
          )}
        </div>

        {/* Right Sidebar: Possible Match Suggestions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="surface-card p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-neutral-700" />
                <h2 className="text-lg font-bold text-neutral-900">Possible Matches</h2>
              </div>
              <Badge tone="neutral">{matches.length} Found</Badge>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Automatically scored in JavaScript by category, keywords, location, and date.
            </p>

            {matches.length === 0 ? (
              <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-5 text-center text-sm text-neutral-500">
                No opposite-type reports currently score above the match threshold.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {matches.map(({ item: matchItem, matchPercentage, reasons }) => (
                  <Link
                    key={matchItem.id}
                    to={`/items/${matchItem.id}`}
                    className="match-suggestion-card block rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 transition hover:border-neutral-400 hover:bg-white hover:shadow-soft"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={matchItem.type === 'lost' ? 'lost' : 'found'}>
                        {capitalize(matchItem.type)}
                      </Badge>
                      <span className="match-score-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold">
                        {matchPercentage}% Match
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-sm font-bold text-neutral-900">{matchItem.title}</h3>
                    <p className="mt-1 text-xs text-neutral-600 line-clamp-2">
                      {matchItem.location} · {formatShortDate(matchItem.date_occurred)}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {reasons.map((reason) => (
                        <span
                          key={reason}
                          className="rounded-md border border-neutral-200 bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-600"
                        >
                          {reason}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (isAuthenticated) {
    return <Wrapper title="Item Details">{content}</Wrapper>;
  }

  return (
    <Wrapper>
      <div className="container-app py-10">{content}</div>
    </Wrapper>
  );
}
