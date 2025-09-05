/**
 * Ejemplos prácticos de uso de Sinsole Advanced
 * Importa este archivo para ver ejemplos en acción
 */

import { sinsole } from './index.js';

// ============================================
// EJEMPLO 1: APLICACIÓN WEB BÁSICA
// ============================================
export function webAppExample() {
  console.log('%c🚀 Ejemplo: Aplicación Web', 'font-size: 16px; font-weight: bold; color: #4CAF50;');
  
  // Configurar categorías personalizadas para la app
  sinsole.addCategories({
    ROUTER: { key: 'ROUTER', label: 'Router System', emoji: '🛣️', color: '#FF9800' },
    COMPONENT: 'Component Lifecycle',
    STATE: { key: 'STATE', label: 'State Management', emoji: '📊', color: '#9C27B0' }
  });
  
  // Simulación de carga de aplicación
  sinsole.log('Iniciando aplicación...', 'APP');
  sinsole.log('Cargando configuración desde /config.json', 'CONFIG');
  sinsole.log('Inicializando store de estado', 'STATE');
  sinsole.log('Configurando rutas principales', 'ROUTER');
  sinsole.log('Montando componente raíz', 'COMPONENT');
  sinsole.success('Aplicación web iniciada correctamente', 'APP');
}

// ============================================
// EJEMPLO 2: SISTEMA E-COMMERCE
// ============================================
export function ecommerceExample() {
  console.log('%c🛒 Ejemplo: Sistema E-Commerce', 'font-size: 16px; font-weight: bold; color: #2196F3;');
  
  // Categorías específicas para e-commerce
  sinsole.addCategories({
    CART: { key: 'CART', label: 'Shopping Cart', emoji: '🛒', color: '#FF5722' },
    PRODUCT: { key: 'PRODUCT', label: 'Product Catalog', emoji: '📦', color: '#4CAF50' },
    PAYMENT: { key: 'PAYMENT', label: 'Payment System', emoji: '💳', color: '#9C27B0' },
    ORDER: { key: 'ORDER', label: 'Order Management', emoji: '📋', color: '#FF9800' }
  });
  
  // Flujo típico de e-commerce
  sinsole.log('Usuario navegando catálogo', 'PRODUCT');
  sinsole.log('Producto agregado: iPhone 15 Pro', 'CART');
  sinsole.log('Aplicando cupón de descuento: SAVE20', 'CART');
  sinsole.log('Calculando impuestos y envío', 'ORDER');
  sinsole.log('Procesando pago con Stripe', 'PAYMENT');
  sinsole.success('Orden #12345 creada exitosamente', 'ORDER');
}

// ============================================
// EJEMPLO 3: API REST CON MEDICIÓN DE PERFORMANCE
// ============================================
export async function apiPerformanceExample() {
  console.log('%c⚡ Ejemplo: API Performance', 'font-size: 16px; font-weight: bold; color: #FF9800;');
  
  sinsole.addCategories({
    MIDDLEWARE: 'Request Middleware',
    VALIDATION: { key: 'VALIDATION', label: 'Data Validation', emoji: '✅', color: '#4CAF50' }
  });
  
  // Simulación de llamadas API con medición
  const userData = await sinsole.measureAsync('GET /api/users', async () => {
    sinsole.log('Validando headers de autorización', 'AUTH');
    sinsole.log('Aplicando middleware de rate limiting', 'MIDDLEWARE');
    sinsole.log('Query: SELECT * FROM users LIMIT 50', 'DB');
    
    // Simular tiempo de respuesta
    await new Promise(resolve => setTimeout(resolve, 150));
    return { users: Array(50).fill().map((_, i) => ({ id: i + 1, name: `User ${i + 1}` })) };
  }, 'API');
  
  await sinsole.measureAsync('POST /api/users', async () => {
    sinsole.log('Validando datos de entrada', 'VALIDATION');
    sinsole.log('Hasheando contraseña', 'AUTH');
    sinsole.log('INSERT INTO users...', 'DB');
    
    await new Promise(resolve => setTimeout(resolve, 200));
    sinsole.success('Usuario creado con ID: 1001', 'DB');
  }, 'API');
  
  sinsole.log(`Total de usuarios obtenidos: ${userData.users.length}`, 'API');
}

// ============================================
// EJEMPLO 4: SISTEMA DE NOTIFICACIONES
// ============================================
export function notificationSystemExample() {
  console.log('%c🔔 Ejemplo: Sistema de Notificaciones', 'font-size: 16px; font-weight: bold; color: #9C27B0;');
  
  sinsole.addCategories({
    PUSH: { key: 'PUSH', label: 'Push Notifications', emoji: '📱', color: '#FF5722' },
    EMAIL_SERVICE: 'Email Service',
    SMS: { key: 'SMS', label: 'SMS Service', emoji: '📲', color: '#4CAF50' }
  });
  
  // Simulación de diferentes tipos de notificaciones
  sinsole.log('Nueva orden recibida - preparando notificaciones', 'NOTIFICATION');
  sinsole.log('Enviando push notification a móvil', 'PUSH');
  sinsole.log('Generando email de confirmación', 'EMAIL_SERVICE');
  sinsole.log('Enviando SMS de confirmación al +34612345678', 'SMS');
  sinsole.log('Guardando notificación en historial', 'DB');
  sinsole.success('Todas las notificaciones enviadas correctamente', 'NOTIFICATION');
}

// ============================================
// EJEMPLO 5: DEBUGGING EN PRODUCCIÓN
// ============================================
export function productionDebuggingExample() {
  console.log('%c🚨 Ejemplo: Debug en Producción', 'font-size: 16px; font-weight: bold; color: #f44336;');
  
  // Simular entorno de producción
  console.log('%cSimulando entorno de producción...', 'color: #FF9800; font-style: italic;');
  console.log('%cLogs deshabilitados por defecto', 'color: #666;');
  
  // Mostrar cómo activar debug en producción
  console.log('%c💡 Para activar debug en producción:', 'font-weight: bold; color: #2196F3;');
  console.log('1. Abre consola del navegador');
  console.log('2. Ejecuta: sd.enable()');
  console.log('3. Opcional: sd.filter("ERROR,AUTH") para ver solo errores');
  console.log('4. Los logs se guardan en localStorage');
  console.log('');
  
  // Demostrar diferentes niveles
  sinsole.error('Error crítico detectado', 'SYSTEM');
  sinsole.warn('Memoria RAM al 90%', 'PERFORMANCE');
  sinsole.info('Usuario admin conectado', 'AUTH');
  sinsole.debug('Debug info (solo visible en nivel DEBUG)', 'DEBUG');
}

// ============================================
// EJEMPLO 6: ANÁLISIS Y ESTADÍSTICAS
// ============================================
export function analyticsExample() {
  console.log('%c📊 Ejemplo: Análisis y Estadísticas', 'font-size: 16px; font-weight: bold; color: #607D8B;');
  
  // Generar muchos logs para estadísticas
  sinsole.addCategories({
    ANALYTICS: 'Analytics Tracking',
    METRICS: { key: 'METRICS', label: 'System Metrics', emoji: '📈', color: '#4CAF50' }
  });
  
  // Simular actividad intensa
  for (let i = 0; i < 10; i++) {
    sinsole.log(`Evento de usuario: page_view_${i}`, 'ANALYTICS');
  }
  
  for (let i = 0; i < 5; i++) {
    sinsole.log(`Métrica del sistema: cpu_${60 + i}%`, 'METRICS');
  }
  
  sinsole.error('Error de conexión a analytics', 'ANALYTICS');
  sinsole.warn('Alto uso de CPU detectado', 'METRICS');
  
  console.log('%c📋 Comandos de análisis:', 'font-weight: bold; color: #4CAF50;');
  console.log('sd.stats()     - Ver estadísticas por categoría');
  console.log('sd.search("error") - Buscar logs que contengan "error"');
  console.log('sd.export()    - Exportar todos los logs a JSON');
  console.log('sd.last(20)    - Ver últimos 20 logs');
}

// ============================================
// EJEMPLO 7: CONFIGURACIÓN AVANZADA
// ============================================
export function advancedConfigExample() {
  console.log('%c⚙️ Ejemplo: Configuración Avanzada', 'font-size: 16px; font-weight: bold; color: #795548;');
  
  // Configuración completa del sistema
  sinsole.configure({
    level: 'DEBUG',              // Nivel mínimo
    showTimestamp: true,         // Mostrar timestamp
    showCaller: true,           // Mostrar archivo:línea
    showCategory: true,         // Mostrar categoría
    colorize: true,             // Usar colores
    maxHistorySize: 5000,       // Tamaño del historial
    categories: {
      CUSTOM1: { key: 'CUSTOM1', label: 'Mi Categoría', emoji: '🎯', color: '#E91E63' },
      CUSTOM2: 'Otra Categoría Custom',
      MICRO: { key: 'MICRO', label: 'Microservices', emoji: '🔧', color: '#607D8B' }
    }
  });
  
  sinsole.log('Sistema configurado con opciones avanzadas', 'CUSTOM1');
  sinsole.log('Conectando a microservicio de pagos', 'MICRO');
  sinsole.debug('Información de debug ahora visible', 'DEBUG');
  
  console.log('%c🎨 Categorías personalizadas agregadas:', 'font-weight: bold; color: #E91E63;');
  console.log('CUSTOM1, CUSTOM2, MICRO');
}

// ============================================
// FUNCIÓN PRINCIPAL PARA EJECUTAR TODOS LOS EJEMPLOS
// ============================================
export async function runAllExamples() {
  console.clear();
  console.log('%c🎭 Sinsole Advanced - Ejemplos Completos', 'font-size: 20px; font-weight: bold; color: #2196F3; background: #f0f8ff; padding: 10px; border-radius: 5px;');
  console.log('');
  
  webAppExample();
  console.log('');
  
  ecommerceExample();
  console.log('');
  
  await apiPerformanceExample();
  console.log('');
  
  notificationSystemExample();
  console.log('');
  
  productionDebuggingExample();
  console.log('');
  
  analyticsExample();
  console.log('');
  
  advancedConfigExample();
  console.log('');
  
  console.log('%c🎉 ¡Todos los ejemplos ejecutados!', 'font-size: 16px; font-weight: bold; color: #4CAF50; background: #f1f8e9; padding: 8px; border-radius: 4px;');
  console.log('%c💡 Tip: Usa sd.help() para ver todos los comandos disponibles', 'color: #666; font-style: italic;');
}

// Exportar también para uso directo
export { sinsole };

// Auto-ejecutar si se carga directamente
if (import.meta.url === new URL(window.location).href) {
  runAllExamples();
}