'use client'

import { useEffect, useState } from 'react'
import { MessageCircle, Star } from 'lucide-react'
import { toast } from 'sonner'
import { getBrowserClient } from '@/lib/supabase/browser'
import { useAuth } from './auth-provider'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

interface Review {
  id: string
  user_id: string
  rating: number
  content: string | null
  reviewer_name: string | null
  created_at: string
}

function StarRow({
  value,
  onChange,
  readonly = false,
  size = 'md',
}: {
  value: number
  onChange?: (v: number) => void
  readonly?: boolean
  size?: 'sm' | 'md'
}) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(i)}
          onMouseEnter={() => !readonly && setHover(i)}
          onMouseLeave={() => setHover(0)}
          className={cn(
            'transition-transform',
            !readonly && 'hover:scale-110 cursor-pointer',
            readonly && 'cursor-default pointer-events-none',
          )}
        >
          <Star
            className={cn(
              size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5',
              i <= (hover || value)
                ? 'fill-amber-400 text-amber-400'
                : 'text-neutral-300 dark:text-neutral-600',
            )}
          />
        </button>
      ))}
    </div>
  )
}

export function ReviewDialog({
  productId,
  productName,
}: {
  productId: string
  productName: string
}) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [reviews, setReviews] = useState<Review[]>([])
  const [avgRating, setAvgRating] = useState<number | null>(null)
  const [reviewCount, setReviewCount] = useState(0)
  const [myRating, setMyRating] = useState(0)
  const [myContent, setMyContent] = useState('')
  const [fetching, setFetching] = useState(false)
  const [saving, setSaving] = useState(false)

  // Load stats on mount so the trigger button always shows the right numbers
  useEffect(() => {
    loadStats()
  }, [productId])

  // Load full reviews when dialog opens
  useEffect(() => {
    if (open) loadReviews()
  }, [open])

  async function loadStats() {
    const { data } = await getBrowserClient()
      .from('reviews')
      .select('rating')
      .eq('product_id', productId)
    if (data && data.length > 0) {
      setAvgRating(data.reduce((s: number, r: { rating: number }) => s + r.rating, 0) / data.length)
      setReviewCount(data.length)
    }
  }

  async function loadReviews() {
    setFetching(true)
    const { data } = await getBrowserClient()
      .from('reviews')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
    if (data) {
      setReviews(data)
      const mine = data.find((r: { user_id: string; rating: number; content: string | null }) => r.user_id === user?.id)
      if (mine) {
        setMyRating(mine.rating)
        setMyContent(mine.content ?? '')
      }
    }
    setFetching(false)
  }

  async function saveReview() {
    if (!user || myRating === 0) return
    setSaving(true)
    const name = (user.user_metadata?.full_name as string | undefined)
      || user.email?.split('@')[0]
      || 'לקוח'
    const { error } = await getBrowserClient().from('reviews').upsert(
      { user_id: user.id, product_id: productId, rating: myRating, content: myContent || null, reviewer_name: name },
      { onConflict: 'user_id,product_id' },
    )
    if (error) {
      toast.error('שגיאה בשמירת הביקורת')
    } else {
      toast.success('הביקורת נשמרה!')
      await loadReviews()
      await loadStats()
    }
    setSaving(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="flex items-center gap-1 text-xs text-neutral-400 hover:text-amber-400 transition-colors mt-1">
        {avgRating !== null ? (
          <>
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span>{avgRating.toFixed(1)}</span>
            <span className="text-neutral-600">({reviewCount})</span>
          </>
        ) : (
          <>
            <MessageCircle className="h-3 w-3" />
            <span>הוסף ביקורת</span>
          </>
        )}
      </DialogTrigger>

      <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>ביקורות — {productName}</DialogTitle>
        </DialogHeader>

        {/* Add / edit own review */}
        {user ? (
          <div className="space-y-3 rounded-lg border p-4">
            <p className="text-sm font-medium">הדירוג שלך</p>
            <StarRow value={myRating} onChange={setMyRating} />
            <Textarea
              value={myContent}
              onChange={e => setMyContent(e.target.value)}
              placeholder="ספרי לנו על הטעם... (אופציונלי)"
              rows={3}
            />
            <Button size="sm" onClick={saveReview} disabled={saving || myRating === 0}>
              {saving ? 'שומר...' : 'שמור ביקורת'}
            </Button>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
            <a href="/auth" className="text-amber-500 hover:underline">התחבר</a>
            {' '}כדי להשאיר ביקורת
          </div>
        )}

        {/* Reviews list */}
        {fetching ? (
          <p className="py-4 text-center text-sm text-muted-foreground">טוען ביקורות...</p>
        ) : reviews.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            עדיין אין ביקורות — היי הראשון!
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map(r => (
              <div key={r.id} className="border-b pb-4 last:border-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">{r.reviewer_name ?? 'לקוח'}</span>
                  <StarRow value={r.rating} readonly size="sm" />
                </div>
                {r.content && (
                  <p className="mt-1 text-sm text-muted-foreground">{r.content}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground/50">
                  {new Date(r.created_at).toLocaleDateString('he-IL')}
                </p>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
