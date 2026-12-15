import InfiniteProductsFixture from '../components/InfiniteProductsFixture'

// small delay to show the spinner
const getDelay = () => 400

export default function InfiniteScrollPage() {
  return (
    <InfiniteProductsFixture
      title="Infinite Scroll Products"
      description="Scroll down to continuously load more product listings"
      loadingText="Loading more products…"
      getDelay={getDelay}
    />
  )
}
