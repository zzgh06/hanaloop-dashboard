interface SkeletonProps {
  width?: string;
  height?: string;
  className?: string;
}

export default function Skeleton({ width, height, className = '' }: SkeletonProps) {
  return (
    <div
      className={`bg-[#1e2433] animate-pulse rounded ${className}`}
      style={{ width, height }}
    />
  );
}
