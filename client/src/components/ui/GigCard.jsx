import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight, faCircleCheck, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { Badge, CorridorChip, StarRating } from './Primitives';

const FALLBACK_PHOTO = '/images/gigs/default-1.jpg';

function initialsOf(mentor) {
  if (mentor?.initials) return mentor.initials;
  return (mentor?.name || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** Profile photo, or the mentor's initials until they upload one. */
export function MentorAvatar({ mentor, size = 48, className = '' }) {
  const style = { width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.3)) };
  if (mentor?.avatarImage) {
    return <img src={mentor.avatarImage} alt={`${mentor.name} profile photo`} className={`ae-avatar ${className}`} style={style} />;
  }
  return (
    <span className={`ae-avatar ${className}`} style={style} aria-label={`${mentor?.name || 'Mentor'} profile`}>
      {initialsOf(mentor)}
    </span>
  );
}

/** Swipeable photo frame for a gig. Arrows + dots appear when there is more than one photo. */
export function GigCarousel({ images, alt, children }) {
  const photos = images?.length ? images : [FALLBACK_PHOTO];
  const [index, setIndex] = useState(0);
  const touchX = useRef(null);
  const count = photos.length;

  const go = (delta) => setIndex((i) => (i + delta + count) % count);
  const step = (event, delta) => {
    event.preventDefault();
    event.stopPropagation();
    go(delta);
  };
  const onTouchStart = (event) => {
    touchX.current = event.touches[0].clientX;
  };
  const onTouchEnd = (event) => {
    if (touchX.current == null || count < 2) return;
    const dx = event.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className="ae-gig-frame" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="ae-gig-track" style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}>
        {photos.map((src, i) => (
          <div className="ae-gig-slide" key={`${src}-${i}`}>
            <img src={src} alt={i === 0 ? alt : ''} loading={i === 0 ? 'eager' : 'lazy'} draggable={false} />
          </div>
        ))}
      </div>
      <div className="ae-gig-shade" />
      {children}
      {count > 1 && (
        <>
          <button type="button" className="ae-gig-nav ae-gig-prev" aria-label="Previous photo" onClick={(e) => step(e, -1)}>
            <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
          </button>
          <button type="button" className="ae-gig-nav ae-gig-next" aria-label="Next photo" onClick={(e) => step(e, 1)}>
            <FontAwesomeIcon icon={faChevronRight} className="text-xs" />
          </button>
          <div className="ae-gig-dots" aria-hidden="true">
            {photos.map((_, i) => (
              <span key={i} className="ae-gig-dot" data-on={i === index} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * One gig listing, marketplace style: photos on top, the mentor's profile photo
 * on the bottom-left corner of the photo frame, then title, rating and price.
 * Pass `to` to make the whole card a link, or `actions` for the manage view.
 */
export function GigCard({ gig, mentor, to, actions }) {
  return (
    <article className="ae-card ae-gig">
      <div className="ae-gig-media">
        <GigCarousel images={gig.images} alt={gig.title}>
          {mentor.topMentor && <span className="ae-gig-badge">Top Mentor</span>}
        </GigCarousel>
        <MentorAvatar mentor={mentor} size={56} className="ae-gig-avatar" />
      </div>

      <div className="ae-gig-body">
        <div className="ae-gig-by">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate text-sm font-extrabold" style={{ color: 'var(--ink)' }}>
              {mentor.name}
            </span>
            {mentor.verified && (
              <FontAwesomeIcon icon={faCircleCheck} className="shrink-0 text-xs" style={{ color: 'var(--success)' }} title="Verified mentor" />
            )}
          </div>
          <p className="truncate text-xs" style={{ color: 'var(--ink-muted)' }}>
            {mentor.program} · {mentor.university}
          </p>
        </div>

        <h3 className="ae-gig-title">
          {to ? (
            <Link to={to} className="ae-gig-link">
              {gig.title}
            </Link>
          ) : (
            gig.title
          )}
        </h3>

        <div className="flex flex-wrap items-center gap-2">
          <CorridorChip country={mentor.country} />
          {gig.category && <Badge tone="neutral">{gig.category}</Badge>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <StarRating rating={mentor.rating} count={mentor.reviewCount} />
          <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Replies {mentor.responseTime?.replace(/^Under /, 'in under ') || 'soon'}
          </span>
        </div>

        <div className="ae-gig-foot">
          <div className="min-w-0">
            <span className="block text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Starting at
            </span>
            <span className="text-base font-extrabold ae-tnum whitespace-nowrap" style={{ color: 'var(--ink)' }}>
              PKR {Number(gig.pricePkr).toLocaleString()}
            </span>
          </div>
          {actions || (
            <span className="ae-gig-cta shrink-0 text-xs font-bold inline-flex items-center gap-1.5">
              View slots &amp; book <FontAwesomeIcon icon={faArrowRight} />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
