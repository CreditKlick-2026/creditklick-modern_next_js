"use client";

import React from "react";
import { LoanType } from "@/types";
import { LOAN_TABS } from "./calculator.data";

interface EmiTabsProps {
  activeCalculator: LoanType;
  onSelectType: (type: LoanType) => void;
}

export const EmiTabs: React.FC<EmiTabsProps> = ({
  activeCalculator,
  onSelectType,
}) => {
  return (
    <div className="ck-emi-tabs">
      {LOAN_TABS.map((tab) => {
        const isActive = activeCalculator === tab.type;
        return (
          <button
            key={tab.type}
            className={`ck-emi-tab-btn ${isActive ? "ck-emi-tab-active" : ""}`}
            onClick={() => onSelectType(tab.type)}
            type="button"
          >
            <h3 className="text-sm md:text-base font-semibold">
              {tab.title}
            </h3>
            <p className="text-xs md:block hidden">
              {tab.subtitle}
            </p>
          </button>
        );
      })}
    </div>
  );
};
