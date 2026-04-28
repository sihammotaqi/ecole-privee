/**
 * Utility function for conditionally joining class names together.
 * Similar to the 'clsx' library but lightweight for this project.
 * 
 * @param {...any} classes - Class names to be joined
 * @returns {string} - Joined class names
 */
export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Utility function for conditional class names based on conditions
 * 
 * @param {Object} conditions - Object with class names as keys and boolean conditions as values
 * @returns {string} - Class names that meet their conditions
 */
export function conditionalClasses(conditions) {
  return Object.entries(conditions)
    .filter(([className, condition]) => Boolean(condition))
    .map(([className]) => className)
    .join(' ');
}

/**
 * Utility function for creating responsive class combinations
 * 
 * @param {Object} breakpoints - Object with breakpoint names as keys and class names as values
 * @returns {string} - Responsive class names
 */
export function responsiveClasses(breakpoints) {
  const classes = [];
  
  if (breakpoints.mobile) classes.push(breakpoints.mobile);
  if (breakpoints.tablet) classes.push(`md:${breakpoints.tablet}`);
  if (breakpoints.desktop) classes.push(`lg:${breakpoints.desktop}`);
  if (breakpoints.wide) classes.push(`xl:${breakpoints.wide}`);
  
  return classes.join(' ');
}

/**
 * Utility function for creating state-based class names
 * 
 * @param {string} baseClass - Base class name
 * @param {Object} states - Object with state names as keys and boolean conditions as values
 * @param {Object} modifiers - Object with modifier names as keys and class names as values
 * @returns {string} - Complete class name with states and modifiers
 */
export function stateClasses(baseClass, states = {}, modifiers = {}) {
  const classes = [baseClass];
  
  // Add state classes
  Object.entries(states).forEach(([state, isActive]) => {
    if (isActive) {
      classes.push(`${baseClass}--${state}`);
    }
  });
  
  // Add modifier classes
  Object.entries(modifiers).forEach(([modifier, className]) => {
    if (className) {
      classes.push(`${baseClass}--${modifier}`);
    }
  });
  
  return classes.join(' ');
}

/**
 * Utility function for creating variant class names
 * 
 * @param {string} baseClass - Base class name
 * @param {string} variant - Variant name
 * @param {Object} variants - Object with variant names as keys and class names as values
 * @returns {string} - Variant class name
 */
export function variantClasses(baseClass, variant, variants = {}) {
  const variantClass = variants[variant];
  return variantClass ? `${baseClass} ${variantClass}` : baseClass;
}

export default classNames;
