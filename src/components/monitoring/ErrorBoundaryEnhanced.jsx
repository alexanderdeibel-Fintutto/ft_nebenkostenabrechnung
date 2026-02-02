import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import errorLogger from './ErrorLogger';

class ErrorBoundaryEnhanced extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorId: null 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    const errorId = `ERR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.setState({ errorId });

    errorLogger.log(error, {
      componentStack: errorInfo.componentStack,
      severity: 'critical',
      errorId
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorId: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Etwas ist schief gelaufen</h1>
            <p className="text-gray-600 mb-4">Ein unerwarteter Fehler ist aufgetreten.</p>
            {this.state.errorId && (
              <p className="text-xs text-gray-500 mb-6 bg-gray-100 p-3 rounded break-all">
                Fehler-ID: <code>{this.state.errorId}</code>
              </p>
            )}
            <Button 
              onClick={this.handleReset}
              className="bg-indigo-600 hover:bg-indigo-700 w-full"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Versuchen Sie es erneut
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundaryEnhanced;