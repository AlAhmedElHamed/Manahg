import React, { useState, useEffect, useRef, useCallback, useReducer } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  addEdge, 
  useNodesState, 
  useEdgesState,
  Panel,
  getBezierPath,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import { FaArrowLeft, FaSave, FaMinus, FaPlus, FaEye, FaRocket, FaChartLine } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
import './FunnelFlowEditor.css';
import FunnelPreview from './preview/FunnelPreview';
import PublishModal from './publish/PublishModal';
import AnalyticsOverlay from '../analytics/AnalyticsOverlay';

// Custom node components
import LandingPageNode from './nodes/LandingPageNode';
import ConditionNode from './nodes/ConditionNode';
import ActionNode from './nodes/ActionNode';
import OfferNode from './nodes/OfferNode';
import EmailSequenceNode from './nodes/EmailSequenceNode';
import AnalyticsNode from './nodes/AnalyticsNode';
import DelayNode from './nodes/DelayNode';
import FunnelEditorSidebar from './sidebar/FunnelEditorSidebar';
import PropertyEditorPanel from './panels/PropertyEditorPanel';

// Node types for ReactFlow
const nodeTypes = {
  landingPage: LandingPageNode,
  condition: ConditionNode,
  action: ActionNode,
  offer: OfferNode,
  emailSequence: EmailSequenceNode,
  analytics: AnalyticsNode,
  delay: DelayNode
};

// Custom edge with animated path and labels
const CustomEdge = ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, style = {}, markerEnd, data }) => {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <path
        id={id}
        style={style}
        className="react-flow__edge-path connection-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      {data?.label && (
        <text>
          <textPath 
            href={`#${id}`} 
            style={{ fontSize: '12px' }} 
            startOffset="50%" 
            textAnchor="middle"
            className="edge-text-path"
          >
            {data.label}
          </textPath>
        </text>
      )}
    </>
  );
};

const edgeTypes = {
  custom: CustomEdge,
};

const FunnelFlowEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved', 'saving', 'error'
  const [lastSaved, setLastSaved] = useState(null);
  
  // History for undo/redo
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isUndoRedo, setIsUndoRedo] = useState(false);
  
  // Auto-save timer reference
  const autoSaveTimerRef = useRef(null);
  const [funnel, setFunnel] = useState(null);
  const [availablePages, setAvailablePages] = useState([]);
  const [error, setError] = useState(null);
  const reactFlowWrapper = useRef(null);
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  
  // State for analytics overlay
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  
  // State for preview functionality
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  
  // State for publish functionality
  const [showPublishModal, setShowPublishModal] = useState(false);

  // ReactFlow state with custom handlers for history tracking
  const [nodes, setNodes, onNodesChangeOriginal] = useNodesState([]);
  const [edges, setEdges, onEdgesChangeOriginal] = useEdgesState([]);
  
  // Forward reference for handleSave to avoid circular dependencies
  const handleSaveRef = useRef(null);
  
  // Schedule auto-save with debounce
  const scheduleAutoSave = useCallback(() => {
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }
    
    autoSaveTimerRef.current = setTimeout(() => {
      if (handleSaveRef.current) {
        handleSaveRef.current(true); // true indicates auto-save
      }
    }, 3000);
  }, []);
  
  // Custom node change handler with history tracking
  const onNodesChange = useCallback((changes) => {
    // Only track history for meaningful changes (not just selections)
    const hasMeaningfulChanges = changes.some(change => 
      change.type === 'remove' || change.type === 'position' || change.type === 'dimensions'
    );
    
    if (!isUndoRedo && hasMeaningfulChanges) {
      const currentState = { nodes: [...nodes], edges: [...edges] };
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(currentState);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setSaveStatus('unsaved');
      scheduleAutoSave();
    }
    
    // Apply changes using the original handler
    onNodesChangeOriginal(changes);
  }, [nodes, edges, history, historyIndex, isUndoRedo, scheduleAutoSave, onNodesChangeOriginal]);
  
  // Custom edge change handler with history tracking
  const onEdgesChange = useCallback((changes) => {
    if (!isUndoRedo && changes.length > 0) {
      const currentState = { nodes: [...nodes], edges: [...edges] };
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(currentState);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
      setSaveStatus('unsaved');
      scheduleAutoSave();
    }
    
    // Apply changes using the original handler
    onEdgesChangeOriginal(changes);
  }, [nodes, edges, history, historyIndex, isUndoRedo, scheduleAutoSave, onEdgesChangeOriginal]);
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch all landing pages
      const pagesResponse = await axios.get('/api/landing-pages');
      // Ensure availablePages is always an array
      const allPages = Array.isArray(pagesResponse.data) ? pagesResponse.data : [];
      
      // Set available pages
      setAvailablePages(allPages);
      
      // Convert funnel pages to ReactFlow nodes and edges
      if (funnel && funnel.pages && funnel.pages.length > 0) {
        const flowData = convertFunnelToFlow(funnel.pages, allPages);
        setNodes(flowData.nodes);
        setEdges(flowData.edges);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load funnel data');
      setLoading(false);
    }
  }, [funnel]);

  // Fetch analytics data when needed
  const fetchAnalyticsData = useCallback(async () => {
    if (!showAnalytics || !id) return;
    
    try {
      const response = await axios.get(`/api/analytics/funnels/${id}`);
      setAnalyticsData(response.data);
    } catch (err) {
      console.error('Failed to fetch analytics data:', err);
      // Don't set error state here to avoid disrupting the main UI
    }
  }, [id, showAnalytics]);
  
  // Fetch analytics data when analytics panel is opened
  useEffect(() => {
    if (showAnalytics) {
      fetchAnalyticsData();
    }
  }, [showAnalytics, fetchAnalyticsData]);

  useEffect(() => {
    const fetchFunnelData = async () => {
      try {
        setLoading(true);
        
        // Try to fetch from API
        try {
          const response = await axios.get(`/api/funnels/${id}`);
          if (response.data) {
            setFunnel(response.data);
            setLoading(false);
            return;
          }
        } catch (apiError) {
          console.log('API error when fetching funnel, using mock data:', apiError);
        }
        
        // If API fails, check localStorage for mock data
        const mockFunnels = JSON.parse(localStorage.getItem('mockFunnels') || '[]');
        const storedFunnel = mockFunnels.find(f => f._id === id);
        
        if (storedFunnel) {
          setFunnel(storedFunnel);
        } else if (id.startsWith('mock-')) {
          // For mock IDs that aren't in localStorage, create a default structure
          setFunnel({
            _id: id,
            name: 'New Funnel',
            pages: [],
            isActive: false,
            createdAt: new Date()
          });
        } else {
          setError('Funnel not found');
        }
        
        setLoading(false);
      } catch (err) {
        setError('Failed to load funnel data');
        setLoading(false);
      }
    };

    fetchFunnelData();
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [funnel, fetchData]);

  // Convert funnel pages to ReactFlow nodes and edges
  const convertFunnelToFlow = (funnelPages, allPages) => {
    const nodes = [];
    const edges = [];
    
    // Create nodes for each page
    funnelPages.forEach((page, index) => {
      // Find the full page data
      const pageData = allPages.find(p => p._id === page.pageId);
      
      // Create node
      nodes.push({
        id: page.pageId,
        type: 'landingPage',
        position: { x: 250, y: index * 200 },
        data: {
          label: page.title,
          slug: page.slug || pageData?.slug,
          thumbnail: pageData?.thumbnail,
          stats: {
            views: pageData?.analytics?.views || 0,
            conversionRate: pageData?.analytics?.conversionRate || '0%'
          },
          onEdit: () => navigate(`/landing-pages/${page.pageId}/visual-editor`),
          onPreview: () => window.open(`/p/${page.slug || pageData?.slug}`, '_blank'),
          onDelete: () => handleRemoveNode(page.pageId)
        }
      });
      
      // Create condition nodes and edges for each condition
      if (page.conditions && page.conditions.length > 0) {
        page.conditions.forEach((condition, condIndex) => {
          const conditionId = `${page.pageId}-condition-${condIndex}`;
          
          // Create condition node
          nodes.push({
            id: conditionId,
            type: 'condition',
            position: { x: 250, y: (index * 200) + 150 },
            data: {
              conditionType: condition.type,
              value: condition.value,
              onEdit: () => handleEditCondition(conditionId),
              onDelete: () => handleRemoveNode(conditionId)
            }
          });
          
          // Create edge from page to condition
          edges.push({
            id: `${page.pageId}-to-${conditionId}`,
            source: page.pageId,
            target: conditionId
          });
          
          // Create edge from condition to target page
          if (condition.targetPageId) {
            edges.push({
              id: `${conditionId}-to-${condition.targetPageId}`,
              source: conditionId,
              target: condition.targetPageId,
              sourceHandle: 'true'
            });
          }
          
          // If there's a next page in sequence, create a false path
          if (index < funnelPages.length - 1) {
            edges.push({
              id: `${conditionId}-to-${funnelPages[index + 1].pageId}`,
              source: conditionId,
              target: funnelPages[index + 1].pageId,
              sourceHandle: 'false'
            });
          }
        });
      } else if (index < funnelPages.length - 1) {
        // If no conditions, create direct edge to next page
        edges.push({
          id: `${page.pageId}-to-${funnelPages[index + 1].pageId}`,
          source: page.pageId,
          target: funnelPages[index + 1].pageId
        });
      }
    });
    
    return { nodes, edges };
  };

  // Convert ReactFlow nodes and edges back to funnel pages
  const convertFlowToFunnel = () => {
    const pages = [];
    
    // Get all landing page nodes
    const pageNodes = nodes.filter(node => node.type === 'landingPage');
    
    // Process each page
    pageNodes.forEach(pageNode => {
      const page = {
        pageId: pageNode.id,
        title: pageNode.data.label,
        slug: pageNode.data.slug,
        conditions: []
      };
      
      // Find outgoing edges
      const outgoingEdges = edges.filter(edge => edge.source === pageNode.id);
      
      // Process each outgoing edge
      outgoingEdges.forEach(edge => {
        const targetNode = nodes.find(node => node.id === edge.target);
        
        // If target is a condition node
        if (targetNode && targetNode.type === 'condition') {
          // Find condition's true path
          const trueEdge = edges.find(e =>
            e.source === targetNode.id && e.sourceHandle === 'true'
          );
          
          // Find condition's false path
          const falseEdge = edges.find(e =>
            e.source === targetNode.id && e.sourceHandle === 'false'
          );
          
          const condition = {
            type: targetNode.data.conditionType || 'default',
            value: targetNode.data.value || '',
            truePath: trueEdge ? trueEdge.target : '',
            falsePath: falseEdge ? falseEdge.target : ''
          };
          
          // Add condition to page
          page.conditions.push(condition);
        }
      });
      
      // Add page to pages array
      pages.push(page);
    });
    
    // Sort pages based on flow
    const sortedPages = [];
    let currentPageId = null;
    
    // Find start page (no incoming edges)
    for (const page of pages) {
      const hasIncomingEdges = edges.some(edge => 
        edge.target === page.pageId && 
        !edge.sourceHandle // Not from a condition
      );
      
      if (!hasIncomingEdges) {
        currentPageId = page.pageId;
        sortedPages.push(page);
        break;
      }
    }
    
    // Follow the flow to sort pages
    while (currentPageId && sortedPages.length < pages.length) {
      // Find direct edge to next page
      const nextEdge = edges.find(edge => 
        edge.source === currentPageId && 
        !edge.sourceHandle && // Not from a condition
        nodes.find(n => n.id === edge.target && n.type === 'landingPage')
      );
      
      if (nextEdge) {
        currentPageId = nextEdge.target;
        const nextPage = pages.find(p => p.pageId === currentPageId);
        if (nextPage && !sortedPages.includes(nextPage)) {
          sortedPages.push(nextPage);
        } else {
          break; // Avoid infinite loop
        }
      } else {
        break;
      }
    }
    
    // Add any remaining pages
    for (const page of pages) {
      if (!sortedPages.includes(page)) {
        sortedPages.push(page);
      }
    }
    
    // Update order
    return sortedPages.map((page, index) => ({
      ...page,
      order: index
    }));
  };

  // Save function (manual or auto)
  const handleSave = async (isAutoSave = false) => {
    try {
      if (saveStatus === 'saving') return; // Prevent multiple simultaneous saves
      
      setSaving(true);
      setSaveStatus('saving');
      
      // Convert flow to funnel pages
      const pages = convertFlowToFunnel();
      
      await axios.put(`/api/funnels/${id}`, {
        ...funnel,
        pages
      });
      
      setSaving(false);
      setSaveStatus('saved');
      setLastSaved(new Date());
      
      // Only show alert for manual saves
      if (!isAutoSave) {
        // Could use a toast notification instead of alert
        alert('Funnel flow saved successfully!');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save funnel flow');
      setSaving(false);
      setSaveStatus('error');
    }
  };
  
  // Set the handleSave reference for use in scheduleAutoSave
  handleSaveRef.current = handleSave;
  
  // Undo function
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setIsUndoRedo(true);
      const prevState = history[historyIndex - 1];
      setNodes(prevState.nodes);
      setEdges(prevState.edges);
      setHistoryIndex(historyIndex - 1);
      setSaveStatus('unsaved');
      scheduleAutoSave();
      
      // Reset undo/redo flag after state update
      setTimeout(() => setIsUndoRedo(false), 0);
    }
  }, [history, historyIndex, scheduleAutoSave]);
  
  // Redo function
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setIsUndoRedo(true);
      const nextState = history[historyIndex + 1];
      setNodes(nextState.nodes);
      setEdges(nextState.edges);
      setHistoryIndex(historyIndex + 1);
      setSaveStatus('unsaved');
      scheduleAutoSave();
      
      // Reset undo/redo flag after state update
      setTimeout(() => setIsUndoRedo(false), 0);
    }
  }, [history, historyIndex, scheduleAutoSave]);

  const onNodeClick = (event, node) => {
    setSelectedNode(node);
    setPropertyPanelOpen(true);
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const type = event.dataTransfer.getData('application/reactflow');

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      const newNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: getDefaultNodeData(type),
      };

      setNodes((nds) => nds.concat(newNode));
      saveToHistory();
    },
    [reactFlowInstance, saveToHistory]
  );

  const getDefaultNodeData = (type) => {
    switch (type) {
      case 'landingPage':
        return {
          label: 'New Landing Page',
          url: '',
          status: 'draft',
          thumbnail: null,
          stats: { visitors: 0, conversions: 0, conversionRate: 0 },
          onEdit: () => console.log('Edit landing page'),
          onPreview: () => console.log('Preview landing page'),
          onDelete: () => console.log('Delete landing page'),
        };
      case 'condition':
        return {
          label: 'New Condition',
          conditionType: 'form_submitted',
          description: 'Check if form is submitted',
          onEdit: () => console.log('Edit condition'),
          onDelete: () => console.log('Delete condition'),
        };
      case 'action':
        return {
          label: 'New Action',
          actionType: 'redirect',
          description: 'Redirect to another page',
          onEdit: () => console.log('Edit action'),
          onDelete: () => console.log('Delete action'),
        };
      case 'offer':
        return {
          label: 'New Offer',
          offerType: 'product',
          price: 0,
          currency: 'USD',
          status: 'draft',
          thumbnail: null,
          stats: { conversions: 0, revenue: 0, conversionRate: 0 },
          onEdit: () => console.log('Edit offer'),
          onPreview: () => console.log('Preview offer'),
          onDelete: () => console.log('Delete offer'),
        };
      case 'emailSequence':
        return {
          label: 'New Email Sequence',
          emailCount: 0,
          duration: '7 days',
          status: 'draft',
          stats: { subscribers: 0, openRate: 0, clickRate: 0 },
          trigger: 'manual',
          onEdit: () => console.log('Edit email sequence'),
          onAnalytics: () => console.log('View email analytics'),
          onDelete: () => console.log('Delete email sequence'),
        };
      case 'analytics':
        return {
          label: 'Analytics Dashboard',
          metrics: {
            visitors: 0,
            conversions: 0,
            revenue: 0,
            conversionRate: 0,
          },
          trends: {
            visitors: 0,
            conversions: 0,
            revenue: 0,
            conversionRate: 0,
          },
          onViewDetails: () => console.log('View detailed analytics'),
          onExport: () => console.log('Export analytics'),
        };
      case 'delay':
        return {
          label: 'New Delay',
          delayType: 'fixed',
          duration: 1,
          unit: 'hours',
          status: 'active',
          progress: 0,
          stats: { waiting: 0, completed: 0 },
          onEdit: () => console.log('Edit delay'),
          onAnalytics: () => console.log('View delay analytics'),
          onDelete: () => console.log('Delete delay'),
        };
      default:
        return { label: 'New Node' };
    }
  };

  // Prepare data for preview mode
  const handlePreview = () => {
    // Save current state if there are unsaved changes
    if (saveStatus === 'unsaved') {
      handleSave(true);
    }
    
    // Prepare the funnel data for preview
    const previewFunnel = {
      ...funnel,
      pages: nodes.map(node => {
        // Find all edges that have this node as source
        const nodeConnections = edges
          .filter(edge => edge.source === node.id)
          .map(edge => ({
            source: edge.source,
            target: edge.target,
            label: edge.data?.label || '',
            condition: edge.data?.condition || ''
          }));
          
        return {
          ...node.data,
          id: node.id,
          type: node.type,
          connections: nodeConnections
        };
      })
    };
    
    setPreviewData(previewFunnel);
    setShowPreview(true);
  };
  
  // Close preview mode
  const handleClosePreview = () => {
    setShowPreview(false);
    setPreviewData(null);
  };

  if (loading) {
    return (
      <div className="funnel-flow-editor loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="funnel-flow-editor error">
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/funnels')}>
          Back to Funnels
        </button>
      </div>
    );
  }

  return (
    <div className="funnel-flow-editor">
      {showPreview && (
        <FunnelPreview 
          funnel={previewData} 
          onClose={handleClosePreview} 
        />
      )}
      
      {showPublishModal && (
        <PublishModal 
          funnel={funnel} 
          onClose={() => setShowPublishModal(false)} 
          onPublish={handlePublish}
        />
      )}
      
      <div className="editor-header">
        <div className="editor-title">
          <h1>{funnel.name} - {t('funnels.flowConfiguration')}</h1>
        </div>
        <div className="editor-actions">
          <button 
            className="btn btn-outline-secondary me-2" 
            onClick={() => navigate('/funnels')}
          >
            {t('common.cancel')}
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? t('common.saving') : t('funnels.saveFlow')}
          </button>
        </div>
      </div>
      
      <div className="editor-container">
        <FunnelEditorSidebar
          show={showSidebar}
          onToggle={() => setShowSidebar(!showSidebar)}
          availablePages={availablePages}
          onCreatePage={() => navigate('/landing-pages/create')}
          onDragStart={(event, type, id) => {
            if (type === 'page') {
              event.dataTransfer.setData('application/reactflow', id);
            } else if (type === 'nodetype') {
              event.dataTransfer.setData('application/reactflow/nodetype', id);
            }
            event.dataTransfer.effectAllowed = 'move';
          }}
        />
        
        <div className="flow-editor-main" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onInit={setReactFlowInstance}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            attributionPosition="bottom-right"
            minZoom={0.2}
            maxZoom={1.5}
            deleteKeyCode={['Backspace', 'Delete']}
            multiSelectionKeyCode={['Control', 'Meta']}
            selectionKeyCode={['Shift']}
          >
            <Controls />
            <MiniMap />
            <Background color="#aaa" gap={16} />
            
            {/* Save status panel */}
            <Panel position="top-left" className="flow-editor-status-panel">
              <div className={`save-status ${saveStatus}`}>
                {saveStatus === 'saved' && lastSaved && (
                  <span>{t('Last saved')}: {new Date(lastSaved).toLocaleTimeString()}</span>
                )}
                {saveStatus === 'unsaved' && <span>{t('Unsaved changes')}</span>}
                {saveStatus === 'saving' && <span>{t('Saving...')}</span>}
                {saveStatus === 'error' && <span>{t('Error saving')}</span>}
              </div>
            </Panel>
            
            {/* Undo/Redo panel */}
            <Panel position="top-center" className="flow-editor-history-panel">
              <button 
                className="panel-button" 
                onClick={handleUndo} 
                disabled={historyIndex <= 0}
                title={t('Undo')}
              >
                <span className="fa fa-undo"></span>
              </button>
              <button 
                className="panel-button" 
                onClick={handleRedo} 
                disabled={historyIndex >= history.length - 1}
                title={t('Redo')}
              >
                <span className="fa fa-redo"></span>
              </button>
            </Panel>
            
            <Panel position="top-right" className="flow-editor-panel">
              <button 
                className="panel-button" 
                onClick={() => setShowSidebar(!showSidebar)}
                title={showSidebar ? t('funnels.hideSidebar') : t('funnels.showSidebar')}
              >
                {showSidebar ? <FaArrowLeft /> : <FaArrowLeft className="flipped" />}
              </button>
              <button 
                className="panel-button" 
                onClick={() => reactFlowInstance.fitView()}
                title={t('funnels.fitView')}
              >
                <FaMinus />
              </button>
              <button 
                className="panel-button" 
                onClick={() => reactFlowInstance.zoomTo(1.2)}
                title={t('funnels.zoomIn')}
              >
                <FaPlus />
              </button>
              <button 
                className="panel-button preview-button" 
                onClick={() => handlePreview()}
                title={t('funnels.previewFlow')}
              >
                <FaEye />
              </button>
              <button 
                className="panel-button publish-button" 
                onClick={() => setShowPublishModal(true)}
                title={t('funnels.publishFlow')}
              >
                <FaRocket />
              </button>
              <button 
                className={`panel-button analytics-button ${showAnalytics ? 'active' : ''}`}
                onClick={() => setShowAnalytics(!showAnalytics)}
                title={t('funnels.toggleAnalytics')}
              >
                <FaChartLine />
              </button>
            </Panel>
          </ReactFlow>
        </div>
        
        {selectedNode && showNodePanel && (
          <div className="node-edit-panel">
            <div className="panel-header">
              <h3>
                {selectedNode.type === 'condition' 
                  ? t('funnels.editCondition') 
                  : selectedNode.type === 'action'
                  ? t('funnels.editAction')
                  : t('funnels.editNode')}
              </h3>
              <button 
                className="close-button"
                onClick={() => setShowNodePanel(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <div className="panel-body">
              {selectedNode.type === 'condition' && (
                <div className="form-group">
                  <label>{t('funnels.conditionType')}</label>
                  <select
                    className="form-control"
                    value={selectedNode.data.conditionType}
                    onChange={(e) => handleUpdateNodeData(selectedNode.id, { conditionType: e.target.value })}
                  >
                    <option value="default">{t('funnels.conditionTypeDefault')}</option>
                    <option value="form_submitted">{t('funnels.conditionTypeFormSubmitted')}</option>
                    <option value="button_clicked">{t('funnels.conditionTypeButtonClicked')}</option>
                    <option value="time_spent">{t('funnels.conditionTypeTimeSpent')}</option>
                    <option value="custom">{t('funnels.conditionTypeCustom')}</option>
                  </select>
                  
                  {selectedNode.data.conditionType !== 'default' && (
                    <div className="form-group mt-3">
                      <label>{t('funnels.conditionValue')}</label>
                      {selectedNode.data.conditionType === 'time_spent' ? (
                        <div className="input-group">
                          <input
                            type="number"
                            className="form-control"
                            placeholder={t('funnels.seconds')}
                            value={selectedNode.data.value}
                            onChange={(e) => handleUpdateNodeData(selectedNode.id, { value: e.target.value })}
                          />
                          <div className="input-group-append">
                            <span className="input-group-text">{t('funnels.seconds')}</span>
                          </div>
                        </div>
                      ) : selectedNode.data.conditionType === 'custom' ? (
                        <textarea
                          className="form-control"
                          placeholder={t('funnels.customJavaScript')}
                          value={selectedNode.data.value}
                          onChange={(e) => handleUpdateNodeData(selectedNode.id, { value: e.target.value })}
                          rows={3}
                        />
                      ) : (
                        <input
                          type="text"
                          className="form-control"
                          placeholder={t('funnels.conditionValue')}
                          value={selectedNode.data.value}
                          onChange={(e) => handleUpdateNodeData(selectedNode.id, { value: e.target.value })}
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
              
              {selectedNode.type === 'action' && (
                <div className="form-group">
                  <label>{t('funnels.actionType')}</label>
                  <select
                    className="form-control"
                    value={selectedNode.data.actionType}
                    onChange={(e) => handleUpdateNodeData(selectedNode.id, { actionType: e.target.value })}
                  >
                    <option value="redirect">{t('funnels.actionTypeRedirect')}</option>
                    <option value="show_popup">{t('funnels.actionTypeShowPopup')}</option>
                    <option value="add_to_cart">{t('funnels.actionTypeAddToCart')}</option>
                    <option value="apply_coupon">{t('funnels.actionTypeApplyCoupon')}</option>
                    <option value="send_email">{t('funnels.actionTypeSendEmail')}</option>
                    <option value="custom_script">{t('funnels.actionTypeCustomScript')}</option>
                  </select>
                  
                  <div className="form-group mt-3">
                    {selectedNode.data.actionType === 'redirect' && (
                      <>
                        <label>{t('funnels.redirectUrl')}</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="https://example.com"
                          value={selectedNode.data.target || ''}
                          onChange={(e) => handleUpdateNodeData(selectedNode.id, { target: e.target.value })}
                        />
                      </>
                    )}
                    
                    {selectedNode.data.actionType === 'show_popup' && (
                      <>
                        <label>{t('funnels.selectPopup')}</label>
                        <select
                          className="form-control"
                          value={selectedNode.data.popupId || ''}
                          onChange={(e) => handleUpdateNodeData(selectedNode.id, { popupId: e.target.value })}
                        >
                          <option value="">{t('funnels.selectPopup')}</option>
                          <option value="popup1">Popup 1</option>
                          <option value="popup2">Popup 2</option>
                        </select>
                      </>
                    )}
                    
                    {selectedNode.data.actionType === 'add_to_cart' && (
                      <>
                        <label>{t('funnels.selectProduct')}</label>
                        <select
                          className="form-control"
                          value={selectedNode.data.productId || ''}
                          onChange={(e) => handleUpdateNodeData(selectedNode.id, { productId: e.target.value })}
                        >
                          <option value="">{t('funnels.selectProduct')}</option>
                          <option value="product1">Product 1</option>
                          <option value="product2">Product 2</option>
                        </select>
                      </>
                    )}
                    
                    {selectedNode.data.actionType === 'apply_coupon' && (
                      <>
                        <label>{t('funnels.couponCode')}</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="DISCOUNT20"
                          value={selectedNode.data.couponCode || ''}
                          onChange={(e) => handleUpdateNodeData(selectedNode.id, { couponCode: e.target.value })}
                        />
                      </>
                    )}
                    
                    {selectedNode.data.actionType === 'send_email' && (
                      <>
                        <label>{t('funnels.selectEmailTemplate')}</label>
                        <select
                          className="form-control"
                          value={selectedNode.data.emailTemplate || ''}
                          onChange={(e) => handleUpdateNodeData(selectedNode.id, { emailTemplate: e.target.value })}
                        >
                          <option value="">{t('funnels.selectTemplate')}</option>
                          <option value="welcome">Welcome Email</option>
                          <option value="followup">Follow-up Email</option>
                        </select>
                      </>
                    )}
                    
                    {selectedNode.data.actionType === 'custom_script' && (
                      <>
                        <label>{t('funnels.customScript')}</label>
                        <textarea
                          className="form-control"
                          placeholder={t('funnels.enterCustomScript')}
                          value={selectedNode.data.script || ''}
                          onChange={(e) => handleUpdateNodeData(selectedNode.id, { script: e.target.value })}
                          rows={5}
                        />
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="panel-footer">
              <button 
                className="btn btn-danger"
                onClick={() => {
                  handleRemoveNode(selectedNode.id);
                  setShowNodePanel(false);
                }}
              >
                {t('common.delete')}
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => setShowNodePanel(false)}
              >
                {t('common.done')}
              </button>
            </div>
          </div>
        )}
      </div>
      
      {showAnalytics && (
        <AnalyticsOverlay
          funnelId={id}
          nodes={nodes}
          edges={edges}
          selectedNode={selectedNode}
          onClose={() => setShowAnalytics(false)}
          analyticsData={analyticsData}
        />
      )}
    </div>
  );
};

export default FunnelFlowEditor;
