'use client';

import React from 'react';

interface RecaptchaContainerProps {
  containerId?: string;
}

export const RecaptchaContainer: React.FC<RecaptchaContainerProps> = ({
  containerId = 'recaptcha-container',
}) => {
  return <div id={containerId} className="hidden" aria-hidden="true" />;
};

export default RecaptchaContainer;
