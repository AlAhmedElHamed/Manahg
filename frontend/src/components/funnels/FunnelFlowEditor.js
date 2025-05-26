import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReactFlow, { 
  Background, 
  Controls, 
  MiniMap, 
  addEdge, 
  useNodesState, 
  useEdgesState,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import { FaPlus, FaMinus, FaTrash, FaSave, FaArrowLeft, FaEdit, FaEye, FaCog } from 'react-icons/fa';
import { useTranslation } from '../../hooks/useTranslation';
import { useLanguage } from '../../context/LanguageContext';
import './FunnelFlowEditor.css';

// Custom node components
import LandingPageNode from './nodes/LandingPageNode';
import ConditionNode from './nodes/ConditionNode';
import ActionNode from './nodes/ActionNode';

// Node types for ReactFlow
const nodeTypes = {
  landingPage: LandingPageNode,
  condition: ConditionNode,
  action: ActionNode
};

const FunnelFlowEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [funnel, setFunnel] = useState(null);
  const [availablePages, setAvailablePages] = useState([]);
  const [error, setError] = useState(null);
  const reactFlowWrapper = useRef(null);
  const { t } = useTranslation();
  const { direction } = useLanguage();
  
  // ReactFlow state
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [showNodePanel, setShowNodePanel] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);

  
const fetchData = useCallback(async () => { {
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
    };
    
    fetchData();
  }, []);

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
    
    // Process each page node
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
          
          // Create condition object
          const condition = {
            id: targetNode.id,
            type: targetNode.data.conditionType,
            value: targetNode.data.value,
            targetPageId: trueEdge ? trueEdge.target : ''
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

  const onConnect = useCallback((params) => {
    setEdges(eds => addEdge(params, eds));
  }, [setEdges]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const pageId = event.dataTransfer.getData('application/reactflow');

      // Check if the dropped element is valid
      if (typeof pageId === 'undefined' || !pageId) {
        return;
      }

      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });

      // Find the page data
      const pageData = availablePages.find(page => page._id === pageId);
      
      if (!pageData) return;

      const newNode = {
        id: pageId,
        type: 'landingPage',
        position,
        data: {
          label: pageData.title,
          slug: pageData.slug,
          thumbnail: pageData.thumbnail,
          stats: {
            views: pageData.analytics?.views || 0,
            conversionRate: pageData.analytics?.conversionRate || '0%'
          },
          onEdit: () => navigate(`/landing-pages/${pageId}/visual-editor`),
          onPreview: () => window.open(`/p/${pageData.slug}`, '_blank'),
          onDelete: () => handleRemoveNode(pageId)
        },
      };

      setNodes(nds => nds.concat(newNode));
    },
    [reactFlowInstance, availablePages, navigate]
  );

  const handleAddCondition = (sourceNodeId) => {
    // Create a new condition node
    const sourceNode = nodes.find(node => node.id === sourceNodeId);
    if (!sourceNode) return;
    
    const conditionId = `${sourceNodeId}-condition-${Date.now()}`;
    const position = {
      x: sourceNode.position.x,
      y: sourceNode.position.y + 150
    };
    
    // Add condition node
    const newNode = {
      id: conditionId,
      type: 'condition',
      position,
      data: {
        conditionType: 'default',
        value: '',
        onEdit: () => handleEditCondition(conditionId),
        onDelete: () => handleRemoveNode(conditionId)
      }
    };
    
    setNodes(nds => nds.concat(newNode));
    
    // Add edge from source to condition
    const newEdge = {
      id: `${sourceNodeId}-to-${conditionId}`,
      source: sourceNodeId,
      target: conditionId
    };
    
    setEdges(eds => eds.concat(newEdge));
  };

  const handleAddAction = (sourceNodeId) => {
    // Create a new action node
    const sourceNode = nodes.find(node => node.id === sourceNodeId);
    if (!sourceNode) return;
    
    const actionId = `${sourceNodeId}-action-${Date.now()}`;
    const position = {
      x: sourceNode.position.x,
      y: sourceNode.position.y + 150
    };
    
    // Add action node
    const newNode = {
      id: actionId,
      type: 'action',
      position,
      data: {
        actionType: 'redirect',
        target: '',
        onEdit: () => handleEditAction(actionId),
        onDelete: () => handleRemoveNode(actionId)
      }
    };
    
    setNodes(nds => nds.concat(newNode));
    
    // Add edge from source to action
    const newEdge = {
      id: `${sourceNodeId}-to-${actionId}`,
      source: sourceNodeId,
      target: actionId
    };
    
    setEdges(eds => eds.concat(newEdge));
  };

  const handleRemoveNode = (nodeId) => {
    // Remove the node
    setNodes(nds => nds.filter(node => node.id !== nodeId));
    
    // Remove all connected edges
    setEdges(eds => eds.filter(edge => 
      edge.source !== nodeId && edge.target !== nodeId
    ));
  };

  const handleEditCondition = (conditionId) => {
    // Set the selected node for editing
    const node = nodes.find(node => node.id === conditionId);
    if (node) {
      setSelectedNode(node);
      setShowNodePanel(true);
    }
  };

  const handleEditAction = (actionId) => {
    // Set the selected node for editing
    const node = nodes.find(node => node.id === actionId);
    if (node) {
      setSelectedNode(node);
      setShowNodePanel(true);
    }
  };

  const handleUpdateNodeData = (nodeId, updates) => {
    setNodes(nds => 
      nds.map(node => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              ...updates
            }
          };
        }
        return node;
      })
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Convert flow to funnel pages
      const pages = convertFlowToFunnel();
      
      await axios.put(`/api/funnels/${id}`, {
        ...funnel,
        pages
      });
      
      setSaving(false);
      alert('Funnel flow saved successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save funnel flow');
      setSaving(false);
    }
  };

  const onNodeClick = (event, node) => {
    setSelectedNode(node);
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
        <div className={`flow-editor-sidebar ${showSidebar ? 'open' : 'closed'}`}>
          <div className="sidebar-toggle" onClick={() => setShowSidebar(!showSidebar)}>
            {showSidebar ? <FaArrowLeft /> : <FaArrowLeft className="flipped" />}
          </div>
          
          <div className="sidebar-header">
            <h3>{t('funnels.availablePages')}</h3>
          </div>
          
          <div className="available-pages-list">
            {availablePages.length === 0 ? (
              <div className="empty-list-message">
                <p>{t('funnels.noAvailablePages')}</p>
                <button 
                  className="btn btn-sm btn-outline-primary"
                  onClick={() => navigate('/landing-pages/create')}
                >
                  {t('funnels.createNewPage')}
                </button>
              </div>
            ) : (
              availablePages.map(page => (
                <div 
                  key={page._id}
                  className="page-item available-page"
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData('application/reactflow', page._id);
                    event.dataTransfer.effectAllowed = 'move';
                  }}
                >
                  <div className="page-item-content">
                    <div className="page-icon">
                      <i className="fas fa-file"></i>
                    </div>
                    <div className="page-details">
                      <h4>{page.title}</h4>
                      <p className="page-url">/p/{page.slug}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="sidebar-section">
            <div className="sidebar-header">
              <h3>{t('funnels.nodeTypes')}</h3>
            </div>
            
            <div className="node-types-list">
              <div 
                className="node-type-item"
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('application/reactflow/nodetype', 'condition');
                  event.dataTransfer.effectAllowed = 'move';
                }}
              >
                <div className="node-type-icon condition">
                  <i className="fas fa-code-branch"></i>
                </div>
                <div className="node-type-label">{t('funnels.conditionNode')}</div>
              </div>
              
              <div 
                className="node-type-item"
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData('application/reactflow/nodetype', 'action');
                  event.dataTransfer.effectAllowed = 'move';
                }}
              >
                <div className="node-type-icon action">
                  <i className="fas fa-bolt"></i>
                </div>
                <div className="node-type-label">{t('funnels.actionNode')}</div>
              </div>
            </div>
          </div>
        </div>
        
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
            fitView
            attributionPosition="bottom-right"
            minZoom={0.2}
            maxZoom={1.5}
          >
            <Controls />
            <MiniMap />
            <Background color="#aaa" gap={16} />
            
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
                onClick={handleSave}
                disabled={saving}
                title={t('funnels.saveFlow')}
              >
                <FaSave />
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
    </div>
  );
};

export default FunnelFlowEditor;
