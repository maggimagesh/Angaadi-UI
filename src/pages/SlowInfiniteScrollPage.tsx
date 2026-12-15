import InfiniteProductsFixture from '../components/InfiniteProductsFixture'

// Simulate slow 3G network (3-5 seconds delay)
const getDelay = () => Math.floor(Math.random() * 2000) + 3000

export default function SlowInfiniteScrollPage() {
  return (
    <InfiniteProductsFixture
      title="Slow Infinite Scroll (3G Sim)"
      description="This page simulates a slow 3G network connection. Scrolling to the bottom triggers a 3-5 second delay before new products load."
      loadingText="Simulating 3G network... Loading more products"
      getDelay={getDelay}
    />
  )
}
