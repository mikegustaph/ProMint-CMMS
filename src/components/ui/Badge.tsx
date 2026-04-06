import React from 'react';

interface BadgeProps {
  label: string;
  color: string;
  small?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ label, color, small }) => (
  <span style={{
    display: "inline-block",
    padding: small ? "2px 8px" : "3px 10px",
    borderRadius: 9999,
    fontSize: small ? 11 : 12,
    fontWeight: 600,
    background: color + "22",
    color: color,
    letterSpacing: "0.02em",
    whiteSpace: "nowrap",
  }}>{label}</span>
);
