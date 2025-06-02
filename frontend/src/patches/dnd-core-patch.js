// Patched version of dnd-core functionality

// Define the invariant function that's used by dnd-core
function invariant(condition, format, ...args) {
  if (condition) {
    return;
  }
  
  const message = args.length > 0 
    ? format.replace(/%s/g, () => args.shift())
    : format;
    
  const error = new Error(`Invariant Violation: ${message}`);
  error.name = 'Invariant Violation';
  throw error;
}

// Create a stub for getEmptyImage
function getEmptyImage() {
  const img = new Image();
  img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  return img;
}

// Create DragDropManager class
class DragDropManager {
  constructor() {
    this.backend = null;
    this.registry = {
      addSource: () => {},
      removeSource: () => {},
      addTarget: () => {},
      removeTarget: () => {},
      getSource: () => ({}),
      getTarget: () => ({}),
      getSourceType: () => '',
      getTargetType: () => '',
      isSourceId: () => false,
      isTargetId: () => false,
      getHandlerId: () => null,
      getType: () => null
    };
    this.monitor = this.getMonitor();
    this.actions = this.getActions();
  }
  
  getMonitor() {
    return {
      subscribeToStateChange: () => () => {},
      subscribeToOffsetChange: () => () => {},
      canDragSource: () => true,
      canDropOnTarget: () => true,
      isDragging: () => false,
      isDraggingSource: () => false,
      isOverTarget: () => false,
      getItemType: () => null,
      getItem: () => ({}),
      getSourceId: () => null,
      getTargetIds: () => [],
      getDropResult: () => null,
      didDrop: () => false,
      getInitialClientOffset: () => null,
      getInitialSourceClientOffset: () => null,
      getClientOffset: () => null,
      getDifferenceFromInitialOffset: () => null,
      getSourceClientOffset: () => null
    };
  }
  
  getActions() {
    return {
      beginDrag: () => {},
      publishDragSource: () => {},
      hover: () => {},
      drop: () => {},
      endDrag: () => {}
    };
  }
  
  getBackend() {
    return this.backend;
  }
  
  getRegistry() {
    return this.registry;
  }
  
  setup() {}
}

// Create a createDragDropManager factory function
function createDragDropManager() {
  return new DragDropManager();
}

// Export everything needed by dnd-core
module.exports = {
  invariant: invariant,
  getEmptyImage: getEmptyImage,
  DragDropManager: DragDropManager,
  createDragDropManager: createDragDropManager,
  default: invariant
};
