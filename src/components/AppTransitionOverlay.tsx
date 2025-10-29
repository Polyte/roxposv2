interface AppTransitionOverlayProps {
  isVisible: boolean;
}

export function AppTransitionOverlay({ isVisible }: AppTransitionOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50 animate-fade-in">
      <div className="glass-card-strong p-8 rounded-2xl shadow-lg max-w-sm w-full mx-4">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-3 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
          <div className="text-center space-y-1">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Transitioning...</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Preparing your workspace</p>
          </div>
        </div>
      </div>
    </div>
  );
}
