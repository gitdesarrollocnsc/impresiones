import React, { useState, useRef } from "react";
import TooltipPortal from "./TooltipPortal";

interface TooltipIconProps {
  icon: React.ReactNode;
  text: string;
  className?: string;
}

const TooltipIcon: React.FC<TooltipIconProps> = ({ icon, text, className }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null
  );

  const showTooltip = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();

      setCoords({
        top: rect.bottom + 5, // 35px arriba del icono
        left: rect.left + rect.width / 2,
      });
    }
  };

  const hideTooltip = () => setCoords(null);

  return (
    <>
      <div
        ref={ref}
        className={`inline-block relative ${className}`}
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onClick={hideTooltip}
      >
        {icon}
      </div>

      {coords && (
        <TooltipPortal>
          <div
            className="
              fixed z-[9999]
              px-2 py-1 text-xs text-white bg-black rounded-md
              whitespace-nowrap pointer-events-none
              transition-opacity duration-150
              opacity-100
            "
            style={{
              top: coords.top,
              left: coords.left,
              transform: "translateX(-50%)",
            }}
          >
            {text}
          </div>
        </TooltipPortal>
      )}
    </>
  );
};

export default TooltipIcon;
