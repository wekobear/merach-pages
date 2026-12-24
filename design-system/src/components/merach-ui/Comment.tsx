import { isValidElement, type ReactNode } from 'react';
import { CornerDownRight, ThumbsUp } from 'lucide-react';
import { Avatar } from './Avatar';
import { Rate } from './Rate';
import { Tag } from './Tag';
import { cn, type MerachCommonProps } from './utils';

/* User review or community comment with rating, verification badge, like/reply actions and nested replies. */

export interface MerachCommentProps extends MerachCommonProps {
  author: ReactNode;
  /** Image URL (rendered through `Avatar`) or a custom node. */
  avatar?: ReactNode;
  /** Date or time; rendered with tabular numerals. */
  datetime?: ReactNode;
  content?: ReactNode;
  /** Star rating shown read-only (0–5). */
  rating?: number;
  ratingLabel?: string;
  /** Verification label or a styled Tag. */
  badge?: ReactNode;
  likes?: number;
  /** @default false */
  liked?: boolean;
  onLike?: () => void;
  onReply?: () => void;
  /** Extra action nodes appended after like / reply. */
  actions?: ReactNode;
  /** Nested replies, indented behind a left rail. */
  children?: ReactNode;
}

const ACTION =
  'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[4px] px-2 text-[12.5px] text-[var(--merach-gray-7)] transition-colors hover:bg-[var(--default)] hover:text-[var(--foreground)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14C3FF] dark:text-[var(--muted)]';

export const Comment: React.FC<MerachCommentProps> = ({
  author,
  avatar,
  datetime,
  content,
  rating,
  ratingLabel,
  badge,
  likes,
  liked = false,
  onLike,
  onReply,
  actions,
  children,
  className,
  style,
}) => {
  const avatarNode = typeof avatar === 'string'
    ? <Avatar src={avatar} name={typeof author === 'string' ? author : ''} />
    : avatar;
  const showLike = onLike !== undefined || likes !== undefined;
  const showActions = showLike || onReply !== undefined || actions != null;

  return (
    <div className={cn('flex gap-3', className)} style={style}>
      {avatarNode != null && <div className="shrink-0">{avatarNode}</div>}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[14px] font-semibold text-[var(--foreground)]">{author}</span>
          {badge != null && (isValidElement(badge) && badge.type === Tag
            ? badge
            : <Tag size="sm" intent="brand">{badge}</Tag>)}
          {datetime != null && (
            <span className="ml-auto text-[12px] tabular-nums text-[var(--muted)]">{datetime}</span>
          )}
        </div>
        {rating !== undefined && <Rate ratingLabel={ratingLabel} readOnly size="sm" value={rating} allowHalf className="mt-1" />}
        {content != null && (
          <div className="mt-2 text-[14px] leading-relaxed text-[var(--foreground)]">{content}</div>
        )}
        {showActions && (
          <div role="group" aria-label="评论操作" className="-ml-2 mt-2 flex flex-wrap items-center gap-1">
            {showLike && (onLike ? (
              <button
                type="button"
                aria-pressed={liked}
                aria-label={likes === undefined ? '点赞' : `点赞，${likes} 次`}
                onClick={onLike}
                className={cn(ACTION, liked && 'text-[#0369A1] hover:text-[#0369A1] dark:text-[#14C3FF] dark:hover:text-[#14C3FF]')}
              >
                <ThumbsUp aria-hidden className={cn('h-3.5 w-3.5', liked && 'fill-current')} />
                {likes !== undefined && <span className="tabular-nums">{likes}</span>}
              </button>
            ) : (
              <span aria-label={`${likes} 次点赞`} className={cn(ACTION, 'cursor-default hover:bg-transparent')}>
                <ThumbsUp aria-hidden className="h-3.5 w-3.5" />
                <span className="tabular-nums">{likes}</span>
              </span>
            ))}
            {onReply !== undefined && (
              <button type="button" onClick={onReply} className={ACTION}>
                <CornerDownRight aria-hidden className="h-3.5 w-3.5" />
                回复
              </button>
            )}
            {actions}
          </div>
        )}
        {children != null && (
          <div className="ml-[17px] mt-4 border-l border-[var(--merach-gray-3)] pl-6">{children}</div>
        )}
      </div>
    </div>
  );
};

Comment.displayName = 'Merach.Comment';
