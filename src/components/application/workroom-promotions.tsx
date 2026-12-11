"use client";

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { friendlyFailure, list } from './ui';
import { useApplication, useResource, type Data } from './provider';

const packages = [
  { days: 1, cost: 5, label: 'Quick test', detail: 'A short boost' },
  { days: 3, cost: 10, label: 'Steady reach', detail: 'A few days to grow' },
  { days: 7, cost: 20, label: 'More discovery', detail: 'A full week' },
  { days: 14, cost: 40, label: 'Long campaign', detail: 'Two weeks of reach' },
];

const campaignTypes = [
  { value: 'boost', label: 'Story Boost', detail: 'Increase your story’s visibility in discovery.' },
  { value: 'featured', label: 'Featured review', detail: 'Submit your story for editorial review.' },
  { value: 'reward', label: 'Reader Reward', detail: 'Put Gems toward rewards for readers.' },
] as const;

export function WorkroomPromotions() {
  const { api } = useApplication();
  const resource = useResource(async () => {
    const [promotions, stories, wallet] = await Promise.all([
      api('/promotions'),
      api('/users/me/stories'),
      api('/wallet'),
    ]);
    return { promotions: list(promotions), stories: list(stories), wallet };
  }, []);
  const [storyId, setStoryId] = useState('');
  const [type, setType] = useState<'boost' | 'featured' | 'reward'>('boost');
  const [days, setDays] = useState(3);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  if (resource.loading) return <div role="status" className="react-loading-mark"><span>Loading campaign studio…</span></div>;
  if (resource.error) {
    const failure = friendlyFailure(resource.error, resource.errorStatus);
    return <div role="alert" className="notice error-notice workroom-promo-error"><div><h2>{failure.title}</h2><p>{failure.message}</p></div><div className="react-error-actions">{failure.retry && <button type="button" onClick={resource.reload}>Try again</button>}</div></div>;
  }

  const data = resource.data || { promotions: [], stories: [], wallet: null };
  const stories = data.stories.filter((story: Data) => story.status === 'published' && story.cover_url);
  const promotions = data.promotions;
  const wallet = data.wallet;
  const selectedStory = stories.find((story: Data) => String(story.id) === storyId) || stories[0];
  const selectedPackage = packages.find(item => item.days === days) || packages[1];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !selectedStory || !confirmed) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api('/promotions', {
        method: 'POST',
        body: {
          story_id: selectedStory.id,
          promotion_type: type,
          duration_days: days,
          request_key: crypto.randomUUID(),
        },
      });
      setConfirmed(false);
      setMessage('Your promotion request has been submitted.');
      resource.reload();
    } catch (reason) {
      setError(friendlyFailure(reason).message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="workroom-promotion-page">
    <header className="workroom-promo-heading">
      <div><span className="eyebrow">GROW YOUR READERSHIP</span><h2>Promote a story</h2><p>Choose a published story and a campaign package. You’ll see the Gem cost before submitting.</p></div>
      <Link href="/workroom" className="workroom-promo-back">Back to stories <span aria-hidden="true">→</span></Link>
    </header>

    <div className="workroom-promo-balance">
      <span className="workroom-promo-balance-mark" aria-hidden="true">G</span>
      <div><small>AVAILABLE GEM BALANCE</small><strong>{wallet?.balance == null ? '—' : Number(wallet.balance).toLocaleString()} <span>Gems</span></strong></div>
      <Link href="/profile/balance">Wallet details <span aria-hidden="true">↗</span></Link>
    </div>

    <div className="workroom-promo-layout">
      <form className="workroom-promo-builder" onSubmit={submit}>
        <div className="workroom-promo-section-heading"><span>01</span><div><h3>Choose your story</h3><p>Only published stories with a cover can be promoted.</p></div></div>
        {stories.length ? <>
          <label className="workroom-promo-field">Published story
            <select value={selectedStory ? String(selectedStory.id) : storyId} onChange={event => setStoryId(event.target.value)} required>
              {stories.map((story: Data) => <option key={story.id} value={String(story.id)}>{story.title}</option>)}
            </select>
          </label>

          <div className="workroom-promo-section-heading"><span>02</span><div><h3>Set a campaign goal</h3><p>Pick the promotion that fits what you want to do.</p></div></div>
          <div className="workroom-promo-type-grid">
            {campaignTypes.map(option => <button key={option.value} type="button" className={type === option.value ? 'selected' : ''} aria-pressed={type === option.value} onClick={() => setType(option.value)}>
              <span className="workroom-promo-radio" aria-hidden="true"/><strong>{option.label}</strong><small>{option.detail}</small>
            </button>)}
          </div>

          <div className="workroom-promo-section-heading"><span>03</span><div><h3>Choose a package</h3><p>One clear price for the selected campaign duration.</p></div></div>
          <div className="workroom-promo-package-grid">
            {packages.map(item => <button key={item.days} type="button" className={days === item.days ? 'selected' : ''} aria-pressed={days === item.days} onClick={() => setDays(item.days)}>
              <strong>{item.days}<small>days</small></strong><span>{item.label}</span><b>{item.cost} Gems</b><em>{item.detail}</em>
            </button>)}
          </div>
          <label className="workroom-promo-confirm"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)}/><span>I understand <b>{selectedPackage.cost} Gems</b> will be deducted when I submit. Promotion requests cannot be cancelled.</span></label>
          {error && <p className="workroom-promo-feedback is-error" role="alert">{error}</p>}
          {message && <p className="workroom-promo-feedback" role="status">{message}</p>}
          <button className="workroom-promo-submit" type="submit" disabled={!confirmed || busy}>{busy ? 'Submitting…' : `Submit promotion · ${selectedPackage.cost} Gems`}</button>
        </> : <div className="workroom-promo-empty"><h3>No eligible stories yet</h3><p>Publish a story and add a cover image before starting a promotion.</p><Link href="/workroom">Open your stories <span aria-hidden="true">→</span></Link></div>}
      </form>

      <aside className="workroom-promo-summary" aria-label="Campaign summary">
        <span className="eyebrow">CAMPAIGN PREVIEW</span>
        {selectedStory ? <div className="workroom-promo-story-preview">
          <img src={selectedStory.cover_url} alt="" />
          <div><small>YOUR STORY</small><strong>{selectedStory.title}</strong><span>{selectedStory.genre || 'Original'}</span></div>
        </div> : <div className="workroom-promo-preview-placeholder">Your story preview will appear here.</div>}
        <div className="workroom-promo-summary-rows"><div><span>Campaign</span><strong>{campaignTypes.find(item => item.value === type)?.label}</strong></div><div><span>Duration</span><strong>{days} days</strong></div><div className="total"><span>Total cost</span><strong>{selectedPackage.cost} <small>Gems</small></strong></div></div>
        <p>Featured submissions are reviewed before they go live. Reader Reward campaigns fund reader rewards for the selected duration.</p>
        <Link href="/profile/author-center">Promotion guidelines <span aria-hidden="true">↗</span></Link>
      </aside>
    </div>

    <section className="workroom-promo-activity">
      <header><div><span className="eyebrow">CAMPAIGN HISTORY</span><h3>Your promotions</h3><p>Review status and performance for your submitted campaigns.</p></div><span className="workroom-promo-count">{promotions.length} {promotions.length === 1 ? 'campaign' : 'campaigns'}</span></header>
      {promotions.length ? <div className="workroom-promo-campaigns">{promotions.map((item: Data) => {
        const stats = item.stats || {};
        const status = String(item.status || 'pending').replaceAll('_', ' ');
        return <article className="workroom-promo-campaign" key={item.id}>
          <div className="workroom-promo-campaign-story"><span>{item.story?.cover_url ? <img src={item.story.cover_url} alt=""/> : 'RA'}</span><div><strong>{item.story?.title || item.title || 'Story promotion'}</strong><small>{String(item.promotion_type || 'boost').replaceAll('_', ' ')} · {Number(item.duration_days || 0)} days</small></div></div>
          <span className={`workroom-promo-status status-${String(item.status || 'pending').replaceAll('_', '-')}`}>{status}</span>
          <div className="workroom-promo-campaign-metrics"><span><strong>{Number(stats.impressions || 0).toLocaleString()}</strong><small>Impressions</small></span><span><strong>{Number(stats.clicks || 0).toLocaleString()}</strong><small>Clicks</small></span><span><strong>{Number(item.gem_cost || item.budget || 0).toLocaleString()}</strong><small>Gems spent</small></span></div>
          {item.review_note && <p className="workroom-promo-review-note">{item.review_note}</p>}
        </article>;
      })}</div> : <div className="workroom-promo-no-campaigns"><span aria-hidden="true">↗</span><div><strong>Your campaign activity will show up here</strong><p>Once you submit a promotion, its review status and reader activity will be listed here.</p></div></div>}
    </section>
  </div>;
}
