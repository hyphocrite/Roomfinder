"use client";
import { motion, type HTMLMotionProps } from "motion/react";
import { Loader2 } from "lucide-react";
import { buttonClass, type Size, type Variant } from "./button-styles";
export { buttonClass };

export type ButtonProps = HTMLMotionProps<"button"> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export function Button({ variant = "primary", size = "md", loading, className, children, disabled, ...rest }: ButtonProps) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={buttonClass(variant, size, className)}
      disabled={disabled || loading}
      {...rest}
    >
      <motion.span
        className="inline-flex items-center gap-[inherit]"
        animate={{ opacity: loading ? 0 : 1, y: loading ? -6 : 0 }}
        transition={{ duration: 0.18 }}
      >
        {children as React.ReactNode}
      </motion.span>
      {loading && (
        <motion.span
          className="absolute inset-0 grid place-items-center"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Loader2 className="size-4 animate-spin" />
        </motion.span>
      )}
    </motion.button>
  );
}
