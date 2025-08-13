import React, { useState, useEffect, useCallback } from 'react';
import './AddWidgetModal.css';
import { X, ArrowLeft } from 'lucide-react';
import { 
  Thermometer, 
  Droplets, 
  Zap, 
  Wifi,
  AlertTriangle,
  TrendingUp,
  BarChart3,
  Activity,
  Database
} from 'lucide-react';

// Static fallback data adapted to API structure
const getStaticBundles = (): WidgetBundle[] => [
  {
    id: 'sensors',
    title: 'Sensor Widgets',
    alias: 'sensors',
    description: 'Temperature, humidity, and environmental sensors',
    image: '',
    scada: false,
    widgetCount: 2,
    widgets: [
      {
        id: 'temperature',
        name: 'Temperature Chart',
        description: 'Real-time temperature monitoring',
        icon: <Thermometer size={20} />,
        size: { w: 6, h: 4 }
      },
      {
        id: 'humidity',
        name: 'Humidity Chart',
        description: 'Humidity levels tracking',
        icon: <Droplets size={20} />,
        size: { w: 6, h: 4 }
      }
    ]
  },
  {
    id: 'energy',
    title: 'Energy & Power',
    alias: 'energy',
    description: 'Energy consumption and power monitoring',
    image: '',
    scada: false,
    widgetCount: 1,
    widgets: [
      {
        id: 'energy',
        name: 'Energy Chart',
        description: 'Energy consumption vs production',
        icon: <Zap size={20} />,
        size: { w: 8, h: 4 }
      }
    ]
  },
  {
    id: 'connectivity',
    title: 'Device Connectivity',
    alias: 'connectivity',
    description: 'Device status and network monitoring',
    image: '',
    scada: false,
    widgetCount: 1,
    widgets: [
      {
        id: 'deviceStatus',
        name: 'Device Status',
        description: 'Online/offline device status',
        icon: <Wifi size={20} />,
        size: { w: 4, h: 4 }
      }
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics & Reports',
    alias: 'analytics',
    description: 'Performance analytics and trending data',
    image: '',
    scada: false,
    widgetCount: 1,
    icon: <BarChart3 size={24} />,
    widgets: [
      {
        id: 'performance',
        name: 'Performance Graph',
        description: 'System performance metrics',
        icon: <TrendingUp size={20} />,
        size: { w: 6, h: 4 }
      }
    ]
  },
  {
    id: 'alarms',
    title: 'Alarms & Notifications',
    alias: 'alarms',
    description: 'Alert systems and notification panels',
    image: '',
    scada: false,
    widgetCount: 1,
    widgets: [
      {
        id: 'alerts',
        name: 'Alert Panel',
        description: 'System alerts and warnings',
        icon: <AlertTriangle size={20} />,
        size: { w: 4, h: 4 }
      }
    ]
  }
];

interface WidgetBundle {
  id: string;
  title: string;
  alias: string;
  description: string;
  image: string;
  scada: boolean;
  widgetCount: number;
  // Optional fields for enhanced UI
  widgets?: WidgetType[];
  icon?: React.ReactNode;
}

interface ConfigField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'color';
  value: string | number | boolean;
  required: boolean;
  min?: number;
  max?: number;
}

interface WidgetConfig {
  originalConfig: Record<string, unknown>;
  formFields: ConfigField[];
}

interface ApiWidget {
  id: string;
  createdAt: string;
  updatedAt: string;
  widgetBundleId: string;
  fqn: string;
  name: string;
  deprecated: boolean;
  image: string;
  description: string;
  descriptor: {
    basicModeDirective?: string;
    controllerScript?: string;
    dataKeySettingsDirective?: string;
    dataKeySettingsForm?: unknown[];
    defaultConfig?: string;
    hasBasicMode?: boolean;
    latestDataKeySettingsDirective?: string;
    latestDataKeySettingsForm?: unknown[];
    resources?: unknown[];
    settingsDirective?: string;
    settingsForm?: unknown[];
    sizeX?: number;
    sizeY?: number;
    templateCss?: string;
    templateHtml?: string;
    type?: string;
  };
  resource?: unknown[];
  scada: boolean;
  link: string;
}

interface WidgetType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  size: { w: number; h: number };
}

interface AddWidgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddWidget: (widgetType: string, config?: Record<string, unknown>) => void;
}

const AddWidgetModal: React.FC<AddWidgetModalProps> = ({ isOpen, onClose, onAddWidget }) => {
  const [currentStep, setCurrentStep] = useState<'bundles' | 'widgets' | 'config'>('bundles');
  const [selectedBundle, setSelectedBundle] = useState<WidgetBundle | null>(null);
  const [selectedWidget, setSelectedWidget] = useState<ApiWidget | null>(null);
  const [bundles, setBundles] = useState<WidgetBundle[]>([]);
  const [widgetConfig, setWidgetConfig] = useState<WidgetConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingWidgets, setLoadingWidgets] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch bundles từ API
  const fetchBundles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Attempting to fetch from API...');
      const response = await fetch('http://localhost:8080/api/v1/admin/widgetsBundles');
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('API Response:', data);
      
      // Handle ThingsBoard API response structure: { statusCode, code, data: { data: [...] } }
      let bundlesArray: WidgetBundle[] = [];
      
      if (data && data.data && Array.isArray(data.data.data)) {
        // ThingsBoard API format: response.data.data contains the array
        bundlesArray = data.data.data;
      } else if (Array.isArray(data)) {
        // Direct array response
        bundlesArray = data;
      } else if (data && Array.isArray(data.data)) {
        // Response wrapped in a data property
        bundlesArray = data.data;
      } else if (data && typeof data === 'object') {
        // Single object response, convert to array
        bundlesArray = [data];
      } else {
        throw new Error('Invalid response format');
      }
      
      // Map API data (không cần add icon vì sẽ dùng base64 image)
      const processedBundles: WidgetBundle[] = bundlesArray.map((bundle: WidgetBundle) => ({
        ...bundle,
        widgets: []
      }));
      
      setBundles(processedBundles);
    } catch (err) {
      console.error('Error fetching bundles:', err);
      console.log('Falling back to static data due to error:', err);
      setError(`API call failed: ${err}. Using fallback data.`);
      setBundles(getStaticBundles());
    } finally {
      setLoading(false);
    }
  }, []);

  // Helper function to extract base64 image from bundle image field
  const getImageFromBundle = (bundle: WidgetBundle): string | null => {
    if (!bundle.image) return null;
    
    // ThingsBoard image format: "tb-image:...:...;data:image/svg+xml;base64,<base64data>"
    const base64Match = bundle.image.match(/;data:image\/[^;]+;base64,([^"]+)/);
    if (base64Match && base64Match[1]) {
      const mimeTypeMatch = bundle.image.match(/data:(image\/[^;]+);base64/);
      const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/svg+xml';
      return `data:${mimeType};base64,${base64Match[1]}`;
    }
    
    return null;
  };

  // Helper function để get icon based on bundle alias (fallback khi không có image)
  const getIconForBundle = (alias: string): React.ReactNode => {
    const iconMap: { [key: string]: React.ReactNode } = {
      'charts': <BarChart3 size={24} />,
      'cards': <Database size={24} />,
      'controls': <Activity size={24} />,
      'maps': <Activity size={24} />,
      'sensors': <Thermometer size={24} />,
      'energy': <Zap size={24} />,
      'connectivity': <Wifi size={24} />,
      'analytics': <TrendingUp size={24} />,
      'alarms': <AlertTriangle size={24} />
    };
    
    return iconMap[alias] || <BarChart3 size={24} />;
  };

  // Fetch individual widget details from API
  const fetchWidgetDetails = useCallback(async (bundleId: string, widgetId: string) => {
    try {
      console.log(`Fetching widget details for bundle: ${bundleId}, widget: ${widgetId}`);
      const response = await fetch(`http://localhost:8080/api/v1/admin/widgetsBundles/${bundleId}/widgets/${widgetId}`);
      console.log('Widget details response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const widget = await response.json();
      console.log('Widget details API Response:', widget);
      
      return widget as ApiWidget;
      
    } catch (err) {
      console.error('Error fetching widget details:', err);
      throw err;
    }
  }, []);

  // Fetch widgets from API for a selected bundle
  const fetchWidgets = useCallback(async (bundleId: string) => {
    try {
      setLoadingWidgets(true);
      setError(null);
      
      console.log(`Attempting to fetch widgets for bundle: ${bundleId}`);
      const response = await fetch(`http://localhost:8080/api/v1/admin/widgetsBundles/${bundleId}/widgets`);
      console.log('Widgets response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Widgets API Response:', data);
      
      // Handle ThingsBoard API response structure similar to bundles
      let widgetsArray: ApiWidget[] = [];
      
      if (data && data.data && Array.isArray(data.data.data)) {
        // ThingsBoard API format: response.data.data contains the array
        widgetsArray = data.data.data;
      } else if (Array.isArray(data)) {
        // Direct array response
        widgetsArray = data;
      } else if (data && Array.isArray(data.data)) {
        // Response wrapped in a data property
        widgetsArray = data.data;
      } else if (data && typeof data === 'object') {
        // Single object response, convert to array
        widgetsArray = [data];
      } else {
        throw new Error('Invalid widgets response format');
      }
      
      return widgetsArray;
      
    } catch (err) {
      console.error('Error fetching widgets:', err);
      console.log('Using fallback widgets due to error:', err);
      setError(`Widget API call failed: ${err}. Using fallback data.`);
      // Return empty array to trigger fallback
      return [];
    } finally {
      setLoadingWidgets(false);
    }
  }, []);

  // Convert API widget to WidgetType for display
  const convertApiWidgetToWidgetType = (apiWidget: ApiWidget): WidgetType => {
    const iconForWidget = getIconForWidget(apiWidget.fqn);
    const size = {
      w: apiWidget.descriptor?.sizeX || 6,
      h: apiWidget.descriptor?.sizeY || 4
    };
    
    return {
      id: apiWidget.id,
      name: apiWidget.name,
      description: apiWidget.description || 'No description available',
      icon: iconForWidget,
      size: size
    };
  };

  // Helper function to parse defaultConfig and extract form fields
  const parseWidgetConfig = (defaultConfig: string) => {
    try {
      const config = JSON.parse(defaultConfig);
      console.log('Parsed widget config:', config);
      
      // Extract common configurable fields
      const formFields: ConfigField[] = [];
      
      // Title configuration
      if (config.title !== undefined) {
        formFields.push({
          key: 'title',
          label: 'Widget Title',
          type: 'text',
          value: config.title,
          required: false
        });
      }
      
      // Show title configuration
      if (config.showTitle !== undefined) {
        formFields.push({
          key: 'showTitle',
          label: 'Show Title',
          type: 'boolean',
          value: config.showTitle,
          required: false
        });
      }
      
      // Background color
      if (config.backgroundColor !== undefined) {
        formFields.push({
          key: 'backgroundColor',
          label: 'Background Color',
          type: 'color',
          value: config.backgroundColor,
          required: false
        });
      }
      
      // Text color
      if (config.color !== undefined) {
        formFields.push({
          key: 'color',
          label: 'Text Color',
          type: 'color',
          value: config.color,
          required: false
        });
      }
      
      // Show legend for charts
      if (config.settings && config.settings.showLegend !== undefined) {
        formFields.push({
          key: 'settings.showLegend',
          label: 'Show Legend',
          type: 'boolean',
          value: config.settings.showLegend,
          required: false
        });
      }
      
      // Data zoom for charts
      if (config.settings && config.settings.dataZoom !== undefined) {
        formFields.push({
          key: 'settings.dataZoom',
          label: 'Enable Data Zoom',
          type: 'boolean',
          value: config.settings.dataZoom,
          required: false
        });
      }
      
      // Units
      if (config.units !== undefined) {
        formFields.push({
          key: 'units',
          label: 'Units',
          type: 'text',
          value: config.units,
          required: false
        });
      }
      
      // Decimals
      if (config.decimals !== undefined) {
        formFields.push({
          key: 'decimals',
          label: 'Decimal Places',
          type: 'number',
          value: config.decimals,
          min: 0,
          max: 10,
          required: false
        });
      }
      
      return {
        originalConfig: config,
        formFields: formFields
      };
    } catch (error) {
      console.error('Error parsing widget config:', error);
      return {
        originalConfig: {},
        formFields: []
      };
    }
  };

  // Helper function to get icon for specific widget types
  const getIconForWidget = (fqn: string): React.ReactNode => {
    const iconMap: { [key: string]: React.ReactNode } = {
      'time_series_chart': <BarChart3 size={20} />,
      'timeseries_line_chart': <BarChart3 size={20} />,
      'timeseries_bar_chart': <BarChart3 size={20} />,
      'entities_table': <Database size={20} />,
      'timeseries_table': <Database size={20} />,
      'simple_card': <Activity size={20} />,
      'cards': <Activity size={20} />,
      'digital_gauge': <Thermometer size={20} />,
      'analog_gauge': <Thermometer size={20} />,
      'led_indicator': <Zap size={20} />,
      'switch_control': <Zap size={20} />
    };
    
    return iconMap[fqn] || <Activity size={20} />;
  };

  // Load bundles khi modal mở
  useEffect(() => {
    if (isOpen && bundles.length === 0) {
      fetchBundles();
    }
  }, [isOpen, bundles.length, fetchBundles]);

  // Reset state khi đóng modal
  const resetModal = () => {
    setCurrentStep('bundles');
    setSelectedBundle(null);
    setSelectedWidget(null);
    setWidgetConfig(null);
    setError(null);
  };

  const handleBundleSelect = async (bundle: WidgetBundle) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log(`Selected bundle: ${bundle.title} (${bundle.id})`);
      
      // Fetch widgets from API
      const apiWidgets = await fetchWidgets(bundle.id);
      
      let finalWidgets: WidgetType[] = [];
      
      if (apiWidgets && apiWidgets.length > 0) {
        // Convert API widgets to display format
        finalWidgets = apiWidgets.map(convertApiWidgetToWidgetType);
        console.log(`Loaded ${finalWidgets.length} widgets from API`);
      } else {
        // Use fallback widgets
        finalWidgets = getStaticWidgetsForBundle(bundle.alias);
        console.log(`Using ${finalWidgets.length} static fallback widgets`);
      }
      
      setSelectedBundle({ 
        ...bundle, 
        widgets: finalWidgets 
      });
      
    } catch (error) {
      console.error('Error in handleBundleSelect:', error);
      setError(`Failed to load widgets: ${error}`);
      
      // Use fallback widgets on error
      setSelectedBundle({ 
        ...bundle, 
        widgets: getStaticWidgetsForBundle(bundle.alias) 
      });
    } finally {
      setLoading(false);
    }
    
    setCurrentStep('widgets');
  };

  // Helper function to get static widgets for a bundle
  const getStaticWidgetsForBundle = (alias: string): WidgetType[] => {
    const widgetMap: { [key: string]: WidgetType[] } = {
      'charts': [
        { id: 'line-chart', name: 'Line Chart', description: 'Time series line chart', icon: <BarChart3 size={20} />, size: { w: 6, h: 4 } },
        { id: 'bar-chart', name: 'Bar Chart', description: 'Vertical bar chart', icon: <BarChart3 size={20} />, size: { w: 6, h: 4 } },
        { id: 'pie-chart', name: 'Pie Chart', description: 'Circular pie chart', icon: <Activity size={20} />, size: { w: 4, h: 4 } }
      ],
      'cards': [
        { id: 'value-card', name: 'Value Card', description: 'Simple value display', icon: <Database size={20} />, size: { w: 3, h: 2 } },
        { id: 'status-card', name: 'Status Card', description: 'Device status display', icon: <Wifi size={20} />, size: { w: 3, h: 2 } }
      ]
    };
    
    return widgetMap[alias] || [
      { id: 'default', name: 'Default Widget', description: 'Generic widget', icon: <Activity size={20} />, size: { w: 6, h: 4 } }
    ];
  };

  const handleWidgetSelect = async (widgetId: string) => {
    try {
      if (!selectedBundle) return;
      
      // Fetch detailed widget information from API
      const widgetDetails = await fetchWidgetDetails(selectedBundle.id, widgetId);
      console.log('Selected widget details:', widgetDetails);
      
      // Set the selected widget
      setSelectedWidget(widgetDetails);
      
      // Parse the default configuration if available
      if (widgetDetails.descriptor?.defaultConfig) {
        const parsedConfig = parseWidgetConfig(widgetDetails.descriptor.defaultConfig);
        setWidgetConfig(parsedConfig);
        
        // If there are configurable fields, show config step
        if (parsedConfig.formFields.length > 0) {
          setCurrentStep('config');
          return;
        }
      }
      
      // If no config needed, directly add widget
      onAddWidget(widgetId);
      handleClose();
      
    } catch (error) {
      console.error('Error selecting widget:', error);
      // Fallback to just passing the widget ID
      onAddWidget(widgetId);
      handleClose();
    }
  };

  const handleConfigSubmit = () => {
    if (!selectedWidget || !widgetConfig) return;
    
    // Merge form values with original config
    const finalConfig = { ...widgetConfig.originalConfig };
    
    // Apply form field values to config
    widgetConfig.formFields.forEach((field: ConfigField) => {
      const keys = field.key.split('.');
      let target = finalConfig as Record<string, unknown>;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!target[keys[i]]) {
          target[keys[i]] = {};
        }
        target = target[keys[i]] as Record<string, unknown>;
      }
      
      target[keys[keys.length - 1]] = field.value;
    });
    
    console.log('Final widget configuration:', finalConfig);
    
    // Pass the widget with its configuration to the parent
    onAddWidget(selectedWidget.id, finalConfig);
    handleClose();
  };

  const handleConfigFieldChange = (fieldKey: string, value: string | number | boolean) => {
    if (!widgetConfig) return;
    
    const updatedFields = widgetConfig.formFields.map((field: ConfigField) => 
      field.key === fieldKey ? { ...field, value } : field
    );
    
    setWidgetConfig({
      ...widgetConfig,
      formFields: updatedFields
    });
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const handleBack = () => {
    if (currentStep === 'config') {
      setCurrentStep('widgets');
      setSelectedWidget(null);
      setWidgetConfig(null);
    } else if (currentStep === 'widgets') {
      setCurrentStep('bundles');
      setSelectedBundle(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="add-widget-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          {(currentStep === 'widgets' || currentStep === 'config') && (
            <button 
              className="back-btn"
              onClick={handleBack}
              title={currentStep === 'config' ? 'Back to widgets' : 'Back to bundles'}
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <h3>
            {currentStep === 'bundles' 
              ? 'Select Widget Bundle' 
              : currentStep === 'widgets'
              ? `${selectedBundle?.title} - Select Widget`
              : `Configure ${selectedWidget?.name}`
            }
          </h3>
          <button 
            className="close-modal-btn"
            onClick={handleClose}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-content">
          {currentStep === 'bundles' && (
            <div className="bundles-grid">
              {loading ? (
                <div className="loading-state">
                  <p>Loading widget bundles...</p>
                </div>
              ) : error ? (
                <div className="error-state">
                  <p>{error}</p>
                </div>
              ) : (
                bundles.map((bundle: WidgetBundle, index: number) => {
                  const bundleImage = getImageFromBundle(bundle);
                  
                  return (
                    <div 
                      key={bundle.id || `bundle-${index}`}
                      className="bundle-card"
                      onClick={() => handleBundleSelect(bundle)}
                    >
                      <div className="bundle-icon">
                        {bundleImage ? (
                          <img 
                            src={bundleImage} 
                            alt={bundle.title} 
                            style={{ width: '24px', height: '24px' }}
                          />
                        ) : (
                          getIconForBundle(bundle.alias || bundle.id)
                        )}
                      </div>
                      <div className="bundle-info">
                      <h4>{bundle.title}</h4>
                      <p>{bundle.description}</p>
                      <span className="widget-count">
                        {bundle.widgets?.length || bundle.widgetCount} widget{(bundle.widgets?.length || bundle.widgetCount) !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                  );
                })
              )}
            </div>
          )}

          {currentStep === 'widgets' && selectedBundle && (
            <div className="widgets-grid">
              {loadingWidgets ? (
                <div className="loading-state">
                  <p>Loading widgets from {selectedBundle.title}...</p>
                </div>
              ) : selectedBundle.widgets && selectedBundle.widgets.length > 0 ? (
                selectedBundle.widgets.map((widget, index) => (
                  <div 
                    key={widget.id || `widget-${index}`}
                    className="widget-type-card"
                    onClick={() => handleWidgetSelect(widget.id)}
                  >
                    <div className="widget-type-icon">
                      {widget.icon}
                    </div>
                    <div className="widget-info">
                      <h4>{widget.name}</h4>
                      <p>{widget.description}</p>
                      <span className="widget-size">
                        Size: {widget.size.w}x{widget.size.h}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-widgets-state">
                  <p>No widgets available for this bundle</p>
                  {error && (
                    <div className="error-details">
                      <small>{error}</small>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {currentStep === 'config' && selectedWidget && widgetConfig && (
            <div className="config-step">
              <div className="widget-preview">
                <div className="widget-preview-header">
                  <h4>{selectedWidget.name}</h4>
                  <p>{selectedWidget.description}</p>
                </div>
              </div>
              
              <div className="config-form">
                <h5>Widget Configuration</h5>
                {widgetConfig.formFields.length > 0 ? (
                  <div className="config-fields">
                    {widgetConfig.formFields.map((field: ConfigField) => (
                      <div key={field.key} className="config-field">
                        <label htmlFor={field.key}>{field.label}</label>
                        {field.type === 'text' && (
                          <input
                            type="text"
                            id={field.key}
                            value={typeof field.value === 'string' ? field.value : ''}
                            onChange={(e) => handleConfigFieldChange(field.key, e.target.value)}
                            placeholder={field.label}
                            required={field.required}
                          />
                        )}
                        {field.type === 'number' && (
                          <input
                            type="number"
                            id={field.key}
                            value={typeof field.value === 'number' ? field.value : 0}
                            min={field.min}
                            max={field.max}
                            onChange={(e) => handleConfigFieldChange(field.key, parseInt(e.target.value))}
                            required={field.required}
                          />
                        )}
                        {field.type === 'boolean' && (
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              checked={typeof field.value === 'boolean' ? field.value : false}
                              onChange={(e) => handleConfigFieldChange(field.key, e.target.checked)}
                            />
                            <span className="checkmark"></span>
                            {field.label}
                          </label>
                        )}
                        {field.type === 'color' && (
                          <input
                            type="color"
                            id={field.key}
                            value={typeof field.value === 'string' ? field.value : '#000000'}
                            onChange={(e) => handleConfigFieldChange(field.key, e.target.value)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>No configurable options available for this widget.</p>
                )}
                
                <div className="config-actions">
                  <button 
                    className="config-submit-btn primary-btn"
                    onClick={handleConfigSubmit}
                  >
                    Add Widget
                  </button>
                  <button 
                    className="config-cancel-btn secondary-btn"
                    onClick={() => {
                      // Skip configuration and add with defaults
                      onAddWidget(selectedWidget.id);
                      handleClose();
                    }}
                  >
                    Use Defaults
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddWidgetModal;
