/**
 * Sinsole Advanced - Sistema de logging avanzado con categorías y filtros
 * @version 2.1.0
 * @author Geniova Technologies
 * @license MIT
 */

/**
 * Categorías predefinidas de logging
 * Cada categoría tiene un color y emoji asociado para mejor visualización
 */
export const DEFAULT_CATEGORIES = {
  DB: { key: 'DB', label: 'Database', emoji: '🗄️', color: '#4CAF50' },
  STORAGE: { key: 'STORAGE', label: 'Storage', emoji: '💾', color: '#2196F3' },
  AUTH: { key: 'AUTH', label: 'Authentication', emoji: '🔐', color: '#FF9800' },
  NETWORK: { key: 'NETWORK', label: 'Network', emoji: '🌐', color: '#9C27B0' },
  RENDER: { key: 'RENDER', label: 'Rendering', emoji: '🎨', color: '#E91E63' },
  EVENT: { key: 'EVENT', label: 'Events', emoji: '⚡', color: '#00BCD4' },
  LAZY: { key: 'LAZY', label: 'Lazy Loading', emoji: '⏳', color: '#795548' },
  CACHE: { key: 'CACHE', label: 'Cache', emoji: '📦', color: '#607D8B' },
  PERMISSION: { key: 'PERMISSION', label: 'Permissions', emoji: '🔒', color: '#FF5722' },
  NOTIFICATION: { key: 'NOTIFICATION', label: 'Notifications', emoji: '🔔', color: '#009688' },
  FIREBASE: { key: 'FIREBASE', label: 'Firebase', emoji: '🔥', color: '#FFC107' },
  UI: { key: 'UI', label: 'UI Updates', emoji: '🖼️', color: '#3F51B5' },
  CARD: { key: 'CARD', label: 'Card Operations', emoji: '🎴', color: '#8BC34A' },
  MODAL: { key: 'MODAL', label: 'Modals', emoji: '📋', color: '#FF4081' },
  PERF: { key: 'PERF', label: 'Performance', emoji: '⚡', color: '#FF6F00' },
  API: { key: 'API', label: 'API Calls', emoji: '🔌', color: '#673AB7' },
  ROUTER: { key: 'ROUTER', label: 'Routing', emoji: '🧭', color: '#00ACC1' },
  STATE: { key: 'STATE', label: 'State Management', emoji: '📊', color: '#FF7043' },
  FORM: { key: 'FORM', label: 'Forms', emoji: '📝', color: '#AB47BC' },
  VALIDATION: { key: 'VALIDATION', label: 'Validation', emoji: '✔️', color: '#66BB6A' }
};

/**
 * Niveles de logging
 */
export const LogLevels = {
  VERBOSE: 0,
  DEBUG: 1,
  INFO: 2,
  WARN: 3,
  ERROR: 4,
  NONE: 5
};

/**
 * Clase principal de Sinsole Advanced
 */
class SinsoleAdvanced {
  constructor() {
    this.isDevelopment = window.location.hostname === 'localhost' || 
                         window.location.hostname === '127.0.0.1' || 
                         window.location.hostname.includes('.local');
    
    this.isProduction = !this.isDevelopment;
    
    // Categorías disponibles (se pueden extender)
    this.categories = { ...DEFAULT_CATEGORIES };
    
    // Configuración por defecto
    this.config = {
      enabled: this.isDevelopment,
      level: LogLevels.DEBUG,
      filters: new Set(), // Categorías a mostrar (vacío = mostrar todas)
      showTimestamp: true,
      showCaller: true,
      showCategory: true,
      groupSimilar: false,
      persist: false,
      colorize: true,
      productionKey: '_sinsole_debug_', // Clave secreta para debug en producción
      filterKey: '_sinsole_filter_',     // Clave para filtros en localStorage
      maxHistorySize: 1000,
      timestampFormat: 'HH:mm:ss.SSS'   // Formato de timestamp
    };

    // Historial de logs para análisis
    this.history = [];

    // Contadores por categoría
    this.counters = {};

    // Inicializar configuración desde localStorage si existe
    this._loadConfiguration();

    // Exponer comandos útiles en consola
    this._exposeConsoleCommands();
  }

  /**
   * Configura el sistema con opciones personalizadas
   * @param {Object} options - Opciones de configuración
   * @param {Object} options.categories - Categorías personalizadas o adicionales
   * @param {boolean} options.replaceCategories - Si true, reemplaza todas las categorías
   * @param {number} options.level - Nivel mínimo de logging
   * @param {boolean} options.showTimestamp - Mostrar timestamp
   * @param {boolean} options.showCaller - Mostrar archivo y línea
   * @param {boolean} options.showCategory - Mostrar categoría
   * @param {boolean} options.colorize - Usar colores
   * @param {string} options.timestampFormat - Formato del timestamp
   */
  configure(options = {}) {
    // Configurar categorías personalizadas
    if (options.categories) {
      if (options.replaceCategories) {
        // Reemplazar todas las categorías
        this.categories = options.categories;
      } else {
        // Agregar/actualizar categorías manteniendo las existentes
        this.categories = { ...this.categories, ...options.categories };
      }
    }

    // Actualizar otras configuraciones
    Object.keys(options).forEach(key => {
      if (key !== 'categories' && key !== 'replaceCategories' && this.config.hasOwnProperty(key)) {
        this.config[key] = options[key];
      }
    });

    // Validar categorías - asegurar estructura correcta
    Object.entries(this.categories).forEach(([key, cat]) => {
      if (typeof cat === 'string') {
        // Si es solo un string, convertir a objeto completo
        this.categories[key] = {
          key: key,
          label: cat,
          emoji: '📌',
          color: this._generateColor(key)
        };
      } else if (!cat.color) {
        // Si no tiene color, generar uno
        cat.color = this._generateColor(key);
      }
      if (!cat.emoji) {
        cat.emoji = '📌';
      }
    });

    return this;
  }

  /**
   * Genera un color basado en el hash del string
   */
  _generateColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = hash % 360;
    return `hsl(${hue}, 70%, 50%)`;
  }

  /**
   * Agrega nuevas categorías sin eliminar las existentes
   * @param {Object} newCategories - Nuevas categorías a agregar
   */
  addCategories(newCategories) {
    return this.configure({ categories: newCategories, replaceCategories: false });
  }

  /**
   * Carga configuración desde localStorage (especialmente útil en producción)
   */
  _loadConfiguration() {
    try {
      // Verificar si hay debug habilitado en producción
      if (this.isProduction) {
        const debugConfig = localStorage.getItem(this.config.productionKey);
        if (debugConfig) {
          try {
            const config = JSON.parse(debugConfig);
            this.config.enabled = true;
            this.config.level = config.level || LogLevels.INFO;
            console.warn('🔧 Sinsole: Debug mode enabled in production');
          } catch (e) {
            // Si no es JSON válido, solo verificar si existe
            if (debugConfig === 'true' || debugConfig === '1') {
              this.config.enabled = true;
              console.warn('🔧 Sinsole: Debug mode enabled in production');
            }
          }
        }
      }

      // Cargar filtros de categorías
      const filters = localStorage.getItem(this.config.filterKey);
      if (filters) {
        try {
          const filterArray = JSON.parse(filters);
          this.config.filters = new Set(filterArray);
        } catch (e) {
          // Intentar como string separado por comas
          const filterArray = filters.split(',').map(f => f.trim());
          this.config.filters = new Set(filterArray);
        }
      }
    } catch (error) {
      // Silently fail if localStorage is not available
    }
  }

  /**
   * Expone comandos útiles en la consola del navegador
   */
  _exposeConsoleCommands() {
    if (typeof window !== 'undefined') {
      // Comandos de control
      window.sinsoleDebug = {
        enable: () => this.enableDebug(),
        disable: () => this.disableDebug(),
        filter: (categories) => this.setFilter(categories),
        clearFilter: () => this.clearFilter(),
        showCategories: () => this.showAvailableCategories(),
        setLevel: (level) => this.setLevel(level),
        stats: () => this.showStats(),
        clear: () => this.clearHistory(),
        export: () => this.exportLogs(),
        search: (term) => this.searchLogs(term),
        last: (n = 10) => this.showLastLogs(n),
        help: () => this.showHelp()
      };

      // Shortcut más corto
      window.sd = window.sinsoleDebug;
    }
  }

  /**
   * Habilita debug en producción
   */
  enableDebug(level = LogLevels.INFO) {
    this.config.enabled = true;
    this.config.level = level;
    
    if (this.isProduction) {
      localStorage.setItem(this.config.productionKey, JSON.stringify({
        enabled: true,
        level: level,
        timestamp: new Date().toISOString()
      }));
      console.warn('🔧 Sinsole: Debug mode enabled. Use sd.disable() to turn off.');
    }
    
    return 'Debug enabled';
  }

  /**
   * Deshabilita debug
   */
  disableDebug() {
    this.config.enabled = false;
    
    if (this.isProduction) {
      localStorage.removeItem(this.config.productionKey);
      localStorage.removeItem(this.config.filterKey);
    }
    
    return 'Debug disabled';
  }

  /**
   * Establece filtro de categorías
   * @param {string|string[]} categories - Categorías a mostrar
   */
  setFilter(categories) {
    if (!categories) {
      return this.clearFilter();
    }
    
    if (typeof categories === 'string') {
      categories = categories.split(',').map(c => c.trim().toUpperCase());
    }
    
    // Convertir a mayúsculas para consistencia
    categories = categories.map(c => c.toUpperCase());
    
    this.config.filters = new Set(categories);
    
    // Guardar en localStorage
    localStorage.setItem(this.config.filterKey, JSON.stringify(Array.from(this.config.filters)));
    
    return `Filter set to: ${Array.from(this.config.filters).join(', ')}`;
  }

  /**
   * Limpia todos los filtros
   */
  clearFilter() {
    this.config.filters.clear();
    localStorage.removeItem(this.config.filterKey);
    return 'All filters cleared - showing all categories';
  }

  /**
   * Muestra categorías disponibles con información detallada
   */
  showAvailableCategories() {
    console.log('%c📚 Available Categories', 'font-size: 16px; font-weight: bold; color: #2196F3; background: #f0f8ff; padding: 4px; border-radius: 3px;');
    console.log('');
    
    // Crear tabla con datos de categorías
    const categoryData = Object.entries(this.categories).map(([key, cat]) => ({
      '🎯 Category': key,
      '📊 Count': this.counters[key] || 0,
      '🎨 Display': `${cat.emoji} ${cat.label}`,
      '🎪 Example': `sinsole.log("message", "${key}")`
    }));
    
    console.table(categoryData);
    
    // Mostrar estado actual
    console.log('%c📋 Current Status:', 'font-weight: bold; color: #4CAF50; font-size: 13px;');
    console.log(`  • Total categories: ${Object.keys(this.categories).length}`);
    console.log(`  • Debug enabled: ${this.config.enabled ? '✅ YES' : '❌ NO'}`);
    console.log(`  • Current level: ${Object.keys(LogLevels).find(k => LogLevels[k] === this.config.level)}`);
    console.log(`  • Total logs recorded: ${this.history.length}`);
    
    // Mostrar filtros activos
    if (this.config.filters.size > 0) {
      console.log('');
      console.log('%c🔍 Active Filters (only showing these categories):', 'font-weight: bold; color: #FF9800');
      const activeFilters = Array.from(this.config.filters).map(filter => {
        const cat = this.categories[filter];
        return cat ? `${cat.emoji} ${filter} (${cat.label})` : `📌 ${filter}`;
      });
      activeFilters.forEach(filter => console.log(`  • ${filter}`));
      
      console.log('');
      console.log('%c💡 To see all categories: sd.clearFilter()', 'color: #666; font-style: italic;');
    } else {
      console.log(`  • Active filters: None (showing all categories)`);
    }
    
    // Mostrar categorías más usadas
    const topCategories = Object.entries(this.counters)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .filter(([,count]) => count > 0);
      
    if (topCategories.length > 0) {
      console.log('');
      console.log('%c🏆 Most Used Categories:', 'font-weight: bold; color: #E91E63');
      topCategories.forEach(([key, count], index) => {
        const cat = this.categories[key];
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅';
        console.log(`  ${medal} ${cat?.emoji || '📌'} ${key}: ${count} logs`);
      });
    }
    
    console.log('');
    console.log('%c🔧 Quick Actions:', 'font-weight: bold; color: #9C27B0');
    console.log('  sd.filter("DB,AUTH")     // Show only DB and AUTH logs');
    console.log('  sd.filter("UI")          // Show only UI logs');
    console.log('  sd.clearFilter()         // Show all categories');
    console.log('  sd.stats()               // Detailed statistics');
    console.log('  sd.help()                // Complete help guide');
    
    return categoryData;
  }

  /**
   * Establece el nivel de logging
   */
  setLevel(level) {
    if (typeof level === 'string') {
      level = LogLevels[level.toUpperCase()] || LogLevels.INFO;
    }
    this.config.level = level;
    return `Log level set to: ${Object.keys(LogLevels).find(k => LogLevels[k] === level)}`;
  }

  /**
   * Muestra estadísticas de uso
   */
  showStats() {
    const stats = {
      'Total Logs': this.history.length,
      'By Category': {},
      'By Level': {}
    };

    // Contar por categoría
    for (const [key, count] of Object.entries(this.counters)) {
      const cat = this.categories[key];
      stats['By Category'][cat ? `${cat.emoji} ${cat.label}` : key] = count;
    }

    // Contar por nivel
    this.history.forEach(log => {
      stats['By Level'][log.level] = (stats['By Level'][log.level] || 0) + 1;
    });

    console.log('%c📊 Sinsole Statistics', 'font-size: 14px; font-weight: bold; color: #4CAF50');
    console.table(stats['By Category']);
    console.table(stats['By Level']);
    
    return stats;
  }

  /**
   * Busca en el historial de logs
   */
  searchLogs(term) {
    const results = this.history.filter(log => 
      JSON.stringify(log.args).toLowerCase().includes(term.toLowerCase()) ||
      (log.category && log.category.toLowerCase().includes(term.toLowerCase()))
    );
    
    console.log(`%c🔍 Found ${results.length} logs matching "${term}"`, 'font-weight: bold; color: #2196F3');
    results.forEach(log => {
      const cat = this.categories[log.category];
      console.log(
        `%c${new Date(log.timestamp).toLocaleTimeString()} %c${cat?.emoji || '📌'} ${log.category}`,
        'color: #999', 
        `color: ${cat?.color || '#666'}`,
        ...log.args
      );
    });
    
    return results;
  }

  /**
   * Muestra los últimos N logs
   */
  showLastLogs(n = 10) {
    const lastLogs = this.history.slice(-n);
    console.log(`%c📜 Last ${n} logs:`, 'font-weight: bold; color: #2196F3');
    
    lastLogs.forEach(log => {
      const cat = this.categories[log.category];
      console.log(
        `%c${new Date(log.timestamp).toLocaleTimeString()} %c${cat?.emoji || '📌'} ${log.category || 'GENERAL'}`,
        'color: #999', 
        `color: ${cat?.color || '#666'}`,
        ...log.args
      );
    });
    
    return lastLogs;
  }

  /**
   * Exporta logs para análisis
   */
  exportLogs() {
    const data = {
      timestamp: new Date().toISOString(),
      environment: this.isProduction ? 'production' : 'development',
      configuration: {
        level: Object.keys(LogLevels).find(k => LogLevels[k] === this.config.level),
        filters: Array.from(this.config.filters),
        categoriesCount: Object.keys(this.categories).length
      },
      logs: this.history,
      stats: this.showStats()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sinsole-logs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    return `Exported ${this.history.length} logs`;
  }

  /**
   * Muestra ayuda completa y detallada
   */
  showHelp() {
    console.log('%c🔧 Sinsole Advanced v2.1 - Complete Help Guide', 'font-size: 18px; font-weight: bold; color: #2196F3; background: #f0f8ff; padding: 8px; border-radius: 4px;');
    console.log('');
    
    // === BASIC USAGE ===
    console.log('%c📝 BASIC USAGE', 'font-size: 14px; font-weight: bold; color: #4CAF50; text-decoration: underline;');
    console.log('%c  General logs:', 'font-weight: bold; color: #666');
    console.log('    sinsole.log("message")              // General log, always shown');
    console.log('    sinsole.error("error message")      // Error level');
    console.log('    sinsole.warn("warning")             // Warning level');
    console.log('    sinsole.info("information")         // Info level');
    console.log('    sinsole.debug("debug info")         // Debug level');
    console.log('    sinsole.success("operation done")   // Success with ✅');
    console.log('');
    console.log('%c  Categorized logs:', 'font-weight: bold; color: #666');
    console.log('    sinsole.log("Query executed", "DB")');
    console.log('    sinsole.log("User authenticated", "AUTH")');
    console.log('    sinsole.error("Save failed", "FIREBASE")');
    console.log('    sinsole.warn("Cache expired", "CACHE")');
    console.log('');

    // === AVAILABLE CATEGORIES ===
    console.log('%c📚 AVAILABLE CATEGORIES', 'font-size: 14px; font-weight: bold; color: #9C27B0; text-decoration: underline;');
    console.log('%c  Default categories (ready to use):', 'font-weight: bold; color: #666');
    
    // Mostrar categorías organizadas en columnas
    const categories = Object.entries(this.categories);
    const cols = 3;
    for (let i = 0; i < categories.length; i += cols) {
      const row = categories.slice(i, i + cols);
      const line = row.map(([key, cat]) => 
        `${cat.emoji || '📌'} ${key.padEnd(12)} (${cat.label})`
      ).join('  ');
      console.log(`    ${line}`);
    }
    console.log('');
    console.log('%c  Usage examples:', 'font-weight: bold; color: #666');
    console.log('    sinsole.log("Connecting to database", "DB")');
    console.log('    sinsole.log("File uploaded", "STORAGE")');
    console.log('    sinsole.log("Component rendered", "RENDER")');
    console.log('    sinsole.log("API call completed", "API")');
    console.log('');

    // === COMMANDS REFERENCE ===
    console.log('%c⚡ COMMANDS REFERENCE', 'font-size: 14px; font-weight: bold; color: #FF9800; text-decoration: underline;');
    console.log('%c  Use sd.command() or sinsoleDebug.command()', 'font-style: italic; color: #999;');
    console.log('');
    
    // Enable/Disable
    console.log('%c  🟢 Enable/Disable Debug:', 'font-weight: bold; color: #4CAF50');
    console.log('    sd.enable()                    // Enable all logs (INFO level)');
    console.log('    sd.enable("debug")             // Enable with DEBUG level');
    console.log('    sd.enable("error")             // Only ERROR level in production');
    console.log('    sd.disable()                   // Disable all logs');
    console.log('    ');
    
    // Filtering
    console.log('%c  🔍 Filtering Logs:', 'font-weight: bold; color: #2196F3');
    console.log('    sd.filter("DB")                // Show only DATABASE logs');
    console.log('    sd.filter("DB,AUTH")           // Show DATABASE and AUTH logs');
    console.log('    sd.filter("DB,AUTH,FIREBASE")  // Multiple categories');
    console.log('    sd.filter(["UI", "RENDER"])    // Array format');
    console.log('    sd.clearFilter()               // Show ALL categories');
    console.log('    sd.showCategories()            // List all available categories');
    console.log('    ');
    
    // Levels
    console.log('%c  📊 Log Levels:', 'font-weight: bold; color: #9C27B0');
    console.log('    sd.setLevel("verbose")         // Show everything');
    console.log('    sd.setLevel("debug")           // DEBUG and above');
    console.log('    sd.setLevel("info")            // INFO and above (default)');
    console.log('    sd.setLevel("warn")            // WARN and ERROR only');
    console.log('    sd.setLevel("error")           // ERROR only');
    console.log('    sd.setLevel("none")            // Nothing');
    console.log('    ');
    
    // Analysis
    console.log('%c  📈 Analysis & Search:', 'font-weight: bold; color: #FF5722');
    console.log('    sd.stats()                     // Show usage statistics');
    console.log('    sd.search("error")             // Search for "error" in logs');
    console.log('    sd.search("firebase")          // Search for "firebase"');
    console.log('    sd.last()                      // Show last 10 logs');
    console.log('    sd.last(50)                    // Show last 50 logs');
    console.log('    sd.export()                    // Download logs as JSON');
    console.log('    sd.clear()                     // Clear log history');
    console.log('    ');

    // === PRACTICAL EXAMPLES ===
    console.log('%c🎯 PRACTICAL EXAMPLES', 'font-size: 14px; font-weight: bold; color: #E91E63; text-decoration: underline;');
    
    console.log('%c  Scenario 1: Debug database issues', 'font-weight: bold; color: #666');
    console.log('    sd.filter("DB,FIREBASE")       // Only show database logs');
    console.log('    sd.setLevel("debug")           // Show all debug info');
    console.log('    // Now only DB and FIREBASE logs will appear');
    console.log('');
    
    console.log('%c  Scenario 2: Debug UI rendering problems', 'font-weight: bold; color: #666');
    console.log('    sd.filter("UI,RENDER,EVENT")   // Show UI-related logs');
    console.log('    sd.search("render")            // Find rendering issues');
    console.log('');
    
    console.log('%c  Scenario 3: Performance analysis', 'font-weight: bold; color: #666');
    console.log('    sd.filter("PERF")              // Show only performance logs');
    console.log('    sd.search("ms")                // Find timing measurements');
    console.log('    sd.export()                    // Export for analysis');
    console.log('');
    
    console.log('%c  Scenario 4: Production debugging (emergency)', 'font-weight: bold; color: #666');
    console.log('    sd.enable("error")             // Enable only errors');
    console.log('    sd.filter("AUTH,PAYMENT")      // Critical systems only');
    console.log('    // Remember to sd.disable() when done!');
    console.log('');

    // === CUSTOM CATEGORIES ===
    console.log('%c🛠️ CUSTOM CATEGORIES', 'font-size: 14px; font-weight: bold; color: #795548; text-decoration: underline;');
    console.log('%c  Add your own categories:', 'font-weight: bold; color: #666');
    console.log('    sinsole.addCategories({');
    console.log('      PAYMENT: { key: "PAYMENT", label: "Payment System", emoji: "💳", color: "#4CAF50" },');
    console.log('      CHAT: { key: "CHAT", label: "Chat System", emoji: "💬" },');
    console.log('      CUSTOM: "My Simple Category"  // Auto-generates emoji & color');
    console.log('    });');
    console.log('');
    console.log('%c  Then use them:', 'font-weight: bold; color: #666');
    console.log('    sinsole.log("Payment processed", "PAYMENT")');
    console.log('    sinsole.log("Message sent", "CHAT")');
    console.log('    sd.filter("PAYMENT,CHAT")      // Filter by your categories');
    console.log('');

    // === PERFORMANCE MEASUREMENT ===
    console.log('%c⚡ PERFORMANCE MEASUREMENT', 'font-size: 14px; font-weight: bold; color: #FF6F00; text-decoration: underline;');
    console.log('%c  Measure execution time:', 'font-weight: bold; color: #666');
    console.log('    sinsole.measure("DB Query", () => executeQuery())');
    console.log('    await sinsole.measureAsync("API Call", () => fetch("/api"))');
    console.log('    // Automatically logs: "DB Query: 45.23ms" [PERF]');
    console.log('');

    // === TIPS ===
    console.log('%c💡 TIPS & TRICKS', 'font-size: 14px; font-weight: bold; color: #607D8B; text-decoration: underline;');
    console.log('%c  • Categories are case-insensitive: "db", "DB", "Db" all work', 'color: #666');
    console.log('%c  • Use sd.stats() regularly to see which categories are most used', 'color: #666');
    console.log('%c  • In production, always sd.disable() when debugging is done', 'color: #666');
    console.log('%c  • Combine filters and levels: sd.filter("DB"); sd.setLevel("error")', 'color: #666');
    console.log('%c  • Use sd.search() to find specific issues across all logs', 'color: #666');
    console.log('%c  • Export logs for offline analysis: sd.export()', 'color: #666');
    console.log('');

    // === QUICK REFERENCE ===
    console.log('%c📋 QUICK REFERENCE', 'font-size: 14px; font-weight: bold; color: #3F51B5; text-decoration: underline;');
    console.log('%c  Most used commands:', 'font-weight: bold; color: #666');
    console.log('    sd.help()                      // Show this help');
    console.log('    sd.showCategories()            // List categories with counts');
    console.log('    sd.filter("CAT1,CAT2")         // Filter specific categories');
    console.log('    sd.clearFilter()               // Show all');
    console.log('    sd.stats()                     // Usage statistics');
    console.log('    sd.search("term")              // Search logs');
    console.log('    sd.export()                    // Download logs');
    console.log('');
    
    console.log('%c✨ Ready to debug like a pro! Start with sd.showCategories() to see what\'s available.', 'font-weight: bold; color: #4CAF50; background: #e8f5e8; padding: 4px; border-radius: 3px;');
  }

  /**
   * Limpia el historial
   */
  clearHistory() {
    this.history = [];
    this.counters = {};
    return 'History cleared';
  }

  /**
   * Obtiene información del llamador
   */
  _getCallerInfo() {
    if (!this.config.showCaller) return '';
    
    const err = new Error();
    const stackLines = err.stack.split('\n');
    const callerLine = stackLines.find(line =>
      !line.includes('sinsole') &&
      !line.includes('sinsole-advanced') &&
      (line.includes('at ') || line.includes('@'))
    );
    
    if (!callerLine) return '';
    
    const match = callerLine.match(/(?:at\s+)?(?:.*?\s+\()?(.+?):(\d+):(\d+)/);
    if (match) {
      const file = match[1].split('/').pop();
      return `[${file}:${match[2]}]`;
    }
    
    return '';
  }

  /**
   * Formatea el mensaje con categoría y estilos
   */
  _formatMessage(category, level, args) {
    const parts = [];
    const styles = [];
    
    // Timestamp
    if (this.config.showTimestamp) {
      const time = new Date().toLocaleTimeString('es-ES', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        fractionalSecondDigits: 3 
      });
      parts.push(`%c${time}`);
      styles.push('color: #999; font-size: 11px');
    }

    // Categoría
    if (this.config.showCategory && category) {
      const cat = this.categories[category];
      if (cat) {
        parts.push(`%c${cat.emoji} ${cat.label}`);
        styles.push(`color: ${cat.color}; font-weight: bold`);
      } else {
        // Categoría desconocida
        parts.push(`%c📌 ${category}`);
        styles.push(`color: #666; font-weight: bold`);
      }
    }

    // Caller info
    const caller = this._getCallerInfo();
    if (caller) {
      parts.push(`%c${caller}`);
      styles.push('color: #666; font-size: 11px');
    }

    return { 
      format: parts.join(' '), 
      styles,
      message: args
    };
  }

  /**
   * Método interno principal de logging
   */
  _log(args, category = null, level = LogLevels.INFO) {
    // Verificar si está habilitado
    if (!this.config.enabled) return;
    
    // Verificar nivel
    if (level < this.config.level) return;
    
    // Convertir categoría a mayúsculas para consistencia
    if (category) {
      category = category.toUpperCase();
    }
    
    // Verificar filtro de categoría
    if (category && this.config.filters.size > 0 && !this.config.filters.has(category)) {
      return;
    }

    // Actualizar contador
    if (category) {
      this.counters[category] = (this.counters[category] || 0) + 1;
    }

    // Guardar en historial
    const logEntry = {
      timestamp: Date.now(),
      category,
      level: Object.keys(LogLevels).find(k => LogLevels[k] === level),
      args,
      caller: this._getCallerInfo()
    };
    
    this.history.push(logEntry);
    if (this.history.length > this.config.maxHistorySize) {
      this.history.shift();
    }

    // Formatear y mostrar
    const { format, styles, message } = this._formatMessage(category, level, args);
    
    // Seleccionar método de consola según nivel
    let consoleMethod = console.log;
    if (level === LogLevels.ERROR) consoleMethod = console.error;
    else if (level === LogLevels.WARN) consoleMethod = console.warn;
    else if (level === LogLevels.DEBUG) consoleMethod = console.debug;
    
    // Aplicar formato con estilos
    if (this.config.colorize && format) {
      consoleMethod(format, ...styles, ...message);
    } else {
      consoleMethod(...message);
    }
  }

  /**
   * Método principal de logging con categoría opcional
   * @param {...any} args - Argumentos a loggear. Si el último es una categoría válida, se usa como tal
   */
  log(...args) {
    // Verificar si el último argumento es una categoría
    let category = null;
    let logArgs = args;
    
    if (args.length > 1) {
      const lastArg = args[args.length - 1];
      if (typeof lastArg === 'string') {
        const upperLastArg = lastArg.toUpperCase();
        // Verificar si es una categoría conocida o si parece una categoría (mayúsculas, corta)
        if (this.categories[upperLastArg] || (lastArg === upperLastArg && lastArg.length <= 20)) {
          category = upperLastArg;
          logArgs = args.slice(0, -1);
        }
      }
    }
    
    this._log(logArgs, category, LogLevels.INFO);
  }

  /**
   * Métodos de nivel específicos
   */
  debug(...args) {
    const { category, logArgs } = this._extractCategory(args);
    this._log(logArgs, category, LogLevels.DEBUG);
  }

  info(...args) {
    const { category, logArgs } = this._extractCategory(args);
    this._log(logArgs, category, LogLevels.INFO);
  }

  warn(...args) {
    const { category, logArgs } = this._extractCategory(args);
    this._log(logArgs, category, LogLevels.WARN);
  }

  error(...args) {
    const { category, logArgs } = this._extractCategory(args);
    this._log(logArgs, category, LogLevels.ERROR);
  }

  success(...args) {
    const { category, logArgs } = this._extractCategory(args);
    // Agregar emoji de éxito si no está presente
    if (logArgs.length > 0 && typeof logArgs[0] === 'string' && !logArgs[0].includes('✅')) {
      logArgs[0] = `✅ ${logArgs[0]}`;
    }
    this._log(logArgs, category, LogLevels.INFO);
  }

  /**
   * Helper para extraer categoría de los argumentos
   */
  _extractCategory(args) {
    let category = null;
    let logArgs = args;
    
    if (args.length > 1) {
      const lastArg = args[args.length - 1];
      if (typeof lastArg === 'string') {
        const upperLastArg = lastArg.toUpperCase();
        if (this.categories[upperLastArg] || (lastArg === upperLastArg && lastArg.length <= 20)) {
          category = upperLastArg;
          logArgs = args.slice(0, -1);
        }
      }
    }
    
    return { category, logArgs };
  }

  /**
   * Métodos especiales de consola
   */
  table(...args) {
    if (this.config.enabled) {
      console.table(...args);
    }
  }

  group(...args) {
    if (this.config.enabled) {
      console.group(...args);
    }
  }

  groupEnd() {
    if (this.config.enabled) {
      console.groupEnd();
    }
  }

  time(label) {
    if (this.config.enabled) {
      console.time(label);
    }
  }

  timeEnd(label) {
    if (this.config.enabled) {
      console.timeEnd(label);
    }
  }

  /**
   * Método para medir performance
   */
  measure(label, fn, category = 'PERF') {
    if (!this.config.enabled) {
      return typeof fn === 'function' ? fn() : undefined;
    }

    const start = performance.now();
    const result = typeof fn === 'function' ? fn() : undefined;
    const duration = performance.now() - start;
    
    this.log(`${label}: ${duration.toFixed(2)}ms`, category);
    
    return result;
  }

  /**
   * Método async para medir performance
   */
  async measureAsync(label, fn, category = 'PERF') {
    if (!this.config.enabled) {
      return typeof fn === 'function' ? await fn() : undefined;
    }

    const start = performance.now();
    const result = typeof fn === 'function' ? await fn() : undefined;
    const duration = performance.now() - start;
    
    this.log(`${label}: ${duration.toFixed(2)}ms`, category);
    
    return result;
  }
}

// Crear instancia singleton
export const sinsole = new SinsoleAdvanced();

// Exponer globalmente
if (typeof window !== 'undefined') {
  window.sinsole = sinsole;
  window.SinsoleAdvanced = SinsoleAdvanced;
  window.LogLevels = LogLevels;
}

// Compatibilidad con el sistema actual (wrapper)
export default sinsole;