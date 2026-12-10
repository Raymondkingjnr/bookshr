type EmptyStateProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center rounded-xl px-6 py-12 text-center">
      <svg width="150" height="150" viewBox="0 0 400 320" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M94 223L128 171C130 167.667 133.333 166 138 166H262C266.667 166 270 167.667 272 171L306 223V246C306 254 302 258 294 258H106C98 258 94 254 94 246V223Z"
          fill="#E8EDF3"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#748397"
        />
        <path
          d="M111 221L141 182H259L289 221H111Z"
          fill="#D8E1EC"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#748397"
        />
        <path
          d="M141 182H259L274 203H126L141 182Z"
          fill="#F5F7FA"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#748397"
        />
        <path
          d="M126 203H274L289 225H111L126 203Z"
          fill="#E8EDF3"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#748397"
        />
        <path
          d="M94 223C94 221 95.6667 220 99 220H165C168.333 220 170.667 221.667 172 225L176 234C177.333 237.333 180 239 184 239H216C220 239 222.667 237.333 224 234L228 225C229.333 221.667 231.667 220 235 220H301C304.333 220 306 221.667 306 225V246C306 254 302 258 294 258H106C98 258 94 254 94 246V223Z"
          fill="#F5F7FA"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#748397"
        />
        <path d="M188 249H212" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke="#98A5DC" />
        <path
          d="M173 72L217 78L239 105L233 143C232.334 147 230 148.667 226 148L162 139C158 138.333 156.334 136 157 132L165 78C165.667 73.3333 168.334 71.3333 173 72Z"
          fill="#E5ECF8"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#748397"
        />
        <path
          d="M217.001 78L214.001 98C213.334 100.667 214.667 102.333 218.001 103L239.001 105L217.001 78Z"
          fill="#C4CEEE"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#748397"
        />
        <path
          d="M115 108V120M109 114H121"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#A7B3C5"
        />
        <path
          d="M279 127V135M275 131H283"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#A4B1DD"
        />
      </svg>
      <p className="mt-4 text-base font-bold text-gray-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-gray-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
