import React, { PropsWithChildren } from "react";

export const InfoCard: React.FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="flex items-center gap-4 p-4 text-body-sm lg:text-body font-medium rounded bg-surface-raised text-content-primary lg:p-6 lg:gap-6">
      {children}
    </div>
  );
};
