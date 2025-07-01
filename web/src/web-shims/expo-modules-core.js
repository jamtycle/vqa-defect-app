// Web shim for expo-modules-core
export class EventEmitter {
  listeners = new Map();

  addListener(eventName, listener) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName).add(listener);

    return {
      remove: () => {
        this.removeListener(eventName, listener);
      },
    };
  }

  removeListener(eventName, listener) {
    if (this.listeners.has(eventName)) {
      this.listeners.get(eventName).delete(listener);
    }
  }

  emit(eventName, ...args) {
    if (this.listeners.has(eventName)) {
      for (const listener of this.listeners.get(eventName)) {
        listener(...args);
      }
    }
  }
}

export const EventSubscription = {
  remove: () => {},
};

export class UnavailabilityError extends Error {
  constructor(moduleName, functionName) {
    super(`The method or property ${functionName} is not available on web`);
    this.code = "ERR_UNAVAILABLE";
  }
}

export const uuid = () => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0,
      v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};
