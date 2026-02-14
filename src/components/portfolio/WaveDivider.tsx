interface WaveDividerProps {
  fillTop?: string;
  fillBottom?: string;
  flip?: boolean;
  className?: string;
}

const WaveDivider = ({
  fillTop = "hsl(40, 33%, 97%)",
  fillBottom = "hsl(40, 33%, 97%)",
  flip = false,
  className = "",
}: WaveDividerProps) => {
  return (
    <div
      className={`relative w-full overflow-hidden leading-[0] ${flip ? "rotate-180" : ""} ${className}`}
      style={{ marginTop: "-2px", marginBottom: "-2px" }}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="relative block w-full h-[80px] md:h-[120px]"
      >
        <path
          d="M0,0 L0,60 Q180,120 360,60 T720,60 T1080,60 T1440,60 L1440,0 Z"
          fill={fillTop}
        />
        <path
          d="M0,60 Q180,120 360,60 T720,60 T1080,60 T1440,60 L1440,120 L0,120 Z"
          fill={fillBottom}
        />
      </svg>
    </div>
  );
};

export default WaveDivider;
