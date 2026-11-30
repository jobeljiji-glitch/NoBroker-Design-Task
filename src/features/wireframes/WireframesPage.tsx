import { ArrowLeftIcon } from '@phosphor-icons/react'
import { EmptyState } from '../../ui'

/** Placeholder. P13 builds the greyscale lender wireframes here. */
export default function WireframesPage() {
  return (
    <div data-theme="wireframe" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#F2F2F2', padding: 24 }}>
      <div style={{ maxWidth: 420, background: '#fff', borderRadius: 16, padding: 16 }}>
        <EmptyState art="shelf" title="Lender wireframes" body="The greyscale lender flow (L1–L12) lands here in step P13." action={<a href="#/" className="btn btn--secondary btn--M"><span className="btn__content"><ArrowLeftIcon size={18} /> Back to the prototype</span></a>} />
      </div>
    </div>
  )
}
