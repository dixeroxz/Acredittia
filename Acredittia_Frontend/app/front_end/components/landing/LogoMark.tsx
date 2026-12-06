export default function LogoMark({
  className = "h-7 w-7",
  fill = "#3D62F5",
}: {
  className?: string;
  fill?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 100 92" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M50 6 L92 80 L66 80 L50 42 L34 80 L8 80 Z" fill={fill} />
    </svg>
  );
}
