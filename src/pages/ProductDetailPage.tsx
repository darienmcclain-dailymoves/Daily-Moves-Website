import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchProductByHandle, formatPrice } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { AppLayout } from "@/components/layout/AppLayout";
import { Headline } from "@/components/ui/Headline";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function ProductDetailPage() {
  const { handle } = useParams<{ handle: string }>();
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const addItem = useCartStore((state) => state.addItem);

  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', handle],
    queryFn: () => fetchProductByHandle(handle!),
    enabled: !!handle,
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <Skeleton className="aspect-square rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !product) {
    return (
      <AppLayout>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-20 text-center">
          <Headline as="h1" size="lg" className="mb-4">Product Not Found</Headline>
          <p className="text-muted-foreground mb-8">The product you're looking for doesn't exist.</p>
          <Link to="/shop">
            <AthleticButton variant="primary">Back to Shop</AthleticButton>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const images = product.images.edges;
  const variants = product.variants.edges;
  const selectedVariant = variants[selectedVariantIndex]?.node;
  const hasMultipleVariants = variants.length > 1 && variants[0]?.node.title !== 'Default Title';

  const handleAddToCart = () => {
    if (!selectedVariant) return;

    addItem({
      product: { node: product },
      variantId: selectedVariant.id,
      variantTitle: selectedVariant.title,
      price: selectedVariant.price,
      quantity: 1,
      selectedOptions: selectedVariant.selectedOptions,
    });

    toast.success("Added to cart", {
      description: `${product.title}${hasMultipleVariants ? ` - ${selectedVariant.title}` : ''}`,
      position: "top-center",
    });
  };

  const productImage = images[0]?.node.url;

  return (
    <AppLayout>
      <SEO 
        title={product.title}
        description={product.description || `Shop ${product.title} at Daily Moves. Premium athletic gear for athletes who move daily.`}
        image={productImage}
        type="product"
      />
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-20">
        {/* Back link */}
        <Link 
          to="/shop" 
          className="inline-flex items-center text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Back to Shop
        </Link>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-lg overflow-hidden bg-muted">
              {images[selectedImage]?.node ? (
                <img
                  src={images[selectedImage].node.url}
                  alt={images[selectedImage].node.altText || product.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  No image
                </div>
              )}
            </div>
            
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={cn(
                      "flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition-colors",
                      selectedImage === index 
                        ? "border-primary" 
                        : "border-transparent hover:border-muted-foreground/50"
                    )}
                  >
                    <img
                      src={image.node.url}
                      alt={image.node.altText || `${product.title} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Headline as="h1" size="lg">{product.title}</Headline>
              <p className="text-2xl font-semibold mt-2">
                {formatPrice(
                  selectedVariant?.price.amount || product.priceRange.minVariantPrice.amount,
                  selectedVariant?.price.currencyCode || product.priceRange.minVariantPrice.currencyCode
                )}
              </p>
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Variant Selector */}
            {hasMultipleVariants && (
              <div className="space-y-3">
                <label className="text-sm font-medium">
                  {product.options[0]?.name || 'Option'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {variants.map((variant, index) => (
                    <button
                      key={variant.node.id}
                      onClick={() => setSelectedVariantIndex(index)}
                      disabled={!variant.node.availableForSale}
                      className={cn(
                        "px-4 py-2 rounded-md border text-sm font-medium transition-all",
                        selectedVariantIndex === index
                          ? "border-primary bg-primary text-primary-foreground"
                          : variant.node.availableForSale
                            ? "border-border hover:border-foreground"
                            : "border-border text-muted-foreground opacity-50 cursor-not-allowed"
                      )}
                    >
                      {variant.node.selectedOptions.map(opt => opt.value).join(' / ')}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Add to Cart */}
            <AthleticButton 
              variant="primary" 
              size="lg" 
              className="w-full"
              onClick={handleAddToCart}
              disabled={!selectedVariant?.availableForSale}
            >
              {selectedVariant?.availableForSale ? 'Add to Cart' : 'Out of Stock'}
            </AthleticButton>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
