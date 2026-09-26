import React, { useState } from "react";

export default function PopularQueries() {
  const [showAll, setShowAll] = useState(false);

  const queries = [
    { question: "How to register a property in India?", tag: "Property Law" },
    { question: "Marriage registration process?", tag: "Family Law" },
    { question: "Employment rights clarification", tag: "Labour Law" },
    { question: "Divorce documentation in India", tag: "Family Law" },
    { question: "Consumer complaint procedure", tag: "Consumer Law" },
    { question: "How to file an RTI application?", tag: "Civil Law" },
    { question: "Legal advice on startup contracts", tag: "Corporate Law" },
    { question: "How to apply for a patent?", tag: "IP Law" },
  ];

  return (
    <div className="bg-[#353836] p-4 rounded-xl text-white font-['Poppins']">
      <h3 className="font-bold text-lg mb-3">Popular Queries</h3>

      <div
        className={`${
          showAll ? "" : "max-h-48 overflow-y-auto"
        } pr-2 space-y-4 text-sm text-gray-300 transition-all duration-300`}
        style={{
          scrollbarWidth: showAll ? "auto" : "none",
          msOverflowStyle: showAll ? "auto" : "none",
        }}
      >
        {!showAll && (
          <style>
            {`
              .hide-scrollbar::-webkit-scrollbar {
                display: none;
              }
            `}
          </style>
        )}

        <div className={!showAll ? "hide-scrollbar" : ""}>
          {queries.map((item, idx) => (
            <div key={idx}>
              <p className="hover:text-white">{item.question}</p>
              <p className="text-xs text-gray-500">{item.tag}</p>
              <hr className="border-gray-600 mt-2" />
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => setShowAll(!showAll)}
        className="mt-4 w-full bg-[#474747] text-white py-2 rounded hover:bg-gray-700 font-semibold text-sm"
      >
        {showAll ? "Show Less" : "View All Queries"}
      </button>
    </div>
  );
}