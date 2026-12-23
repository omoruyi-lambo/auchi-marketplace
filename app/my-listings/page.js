import { Suspense } from 'react'
import MyListings from './MyListings'

export const metadata = {
  title: 'My listings — Auchi Marketplace',
}

export default function MyListingsPage() {
  return (
    <Suspense fallback={null}>
      <MyListings />
    </Suspense>
  )
}
