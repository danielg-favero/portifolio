import React from "react";

export const Footer: React.FC = () => {
  return (
    <footer className="flex justify-center w-full p-8 bg-surface-alt lg:p-12">
      <p className="text-body-sm font-light text-content-primary">
        Copyright © {`${new Date().getFullYear()}`} - Daniel Gustavo Favero
      </p>
    </footer>
  );
};
