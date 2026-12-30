'use strict';

const BASE_URL = 'https://services.odata.org/V4/Northwind/Northwind.svc/';
const TIMEOUT_MS = 15000;

class Product {
  constructor(data, categoryName, supplierName) {
    this.name = data.ProductName;
    this.categoryId = data.CategoryID;
    this.categoryName = categoryName;
    this.supplierName = supplierName;
    this.unitPrice = Number(data.UnitPrice);
    this.unitsInStock = data.UnitsInStock;
    this.reorderLevel = data.ReorderLevel;
    this.discontinued = data.Discontinued;
  }

  needsReorder() {
    return this.discontinued === false && this.unitsInStock <= this.reorderLevel;
  }

  get stockValue() {
    return this.unitPrice * this.unitsInStock;
  }
}

const SORTERS = {
  'price-asc': (a, b) => a.unitPrice - b.unitPrice,
  'price-desc': (a, b) => b.unitPrice - a.unitPrice,
  'stock-asc': (a, b) => a.unitsInStock - b.unitsInStock,
  'stock-desc': (a, b) => b.unitsInStock - a.unitsInStock,
};

const searchInput = document.querySelector('#search');
const categorySelect = document.querySelector('#category');
const sortSelect = document.querySelector('#sort');
const tableBody = document.querySelector('#product-rows');
const message = document.querySelector('#message');

let allProducts = [];

// The service returns data in pages, so follow @odata.nextLink until the last one
async function fetchAll(path) {
  let url = new URL(path, BASE_URL).href;
  const items = [];

  while (url) {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    const data = await response.json();
    items.push(...data.value);

    const nextLink = data['@odata.nextLink'];
    url = nextLink ? new URL(nextLink, BASE_URL).href : null;
  }

  return items;
}

function formatMoney(value) {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function getStatus(product) {
  if (product.needsReorder()) return { text: 'Needs Reorder', className: 'needs-reorder' };
  if (product.discontinued) return { text: 'Discontinued', className: 'discontinued' };
  return { text: 'In Stock', className: '' };
}

function createCell(label, text, className = '') {
  const cell = document.createElement('td');
  cell.dataset.label = label; // used as the field label on mobile
  cell.textContent = text;
  cell.className = className;
  return cell;
}

function createRow(product) {
  const status = getStatus(product);
  const row = document.createElement('tr');
  row.className = status.className;

  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = status.text;
  const statusCell = createCell('Status', '');
  statusCell.append(badge);

  row.append(
    createCell('Name', product.name),
    createCell('Category', product.categoryName),
    createCell('Supplier', product.supplierName),
    createCell('Price', formatMoney(product.unitPrice), 'number'),
    createCell('Stock', product.unitsInStock, 'number'),
    statusCell,
  );
  return row;
}

function getVisibleProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const categoryId = categorySelect.value;

  const visible = allProducts.filter((product) =>
    product.name.toLowerCase().includes(query) &&
    (categoryId === '' || product.categoryId === Number(categoryId)));

  const sorter = SORTERS[sortSelect.value];
  return sorter ? visible.sort(sorter) : visible;
}

function renderSummary(products) {
  const reorderCount = products.filter((product) => product.needsReorder()).length;
  const totalValue = products.reduce((sum, product) => sum + product.stockValue, 0);

  document.querySelector('#total-count').textContent = products.length;
  document.querySelector('#reorder-count').textContent = reorderCount;
  document.querySelector('#total-value').textContent = formatMoney(totalValue);
}

function render() {
  const products = getVisibleProducts();
  tableBody.replaceChildren(...products.map(createRow));
  document.querySelector('#empty').hidden = products.length > 0;
  renderSummary(products);
}

async function init() {
  try {
    const [products, categories, suppliers] = await Promise.all([
      fetchAll('Products?$select=ProductID,ProductName,SupplierID,CategoryID,UnitPrice,UnitsInStock,UnitsOnOrder,ReorderLevel,Discontinued'),
      fetchAll('Categories?$select=CategoryID,CategoryName'),
      fetchAll('Suppliers?$select=SupplierID,CompanyName,Country'),
    ]);

    // Lookup maps to join products with their category and supplier
    const categoryNames = new Map(categories.map((c) => [c.CategoryID, c.CategoryName]));
    const supplierNames = new Map(suppliers.map((s) => [s.SupplierID, s.CompanyName]));

    allProducts = products.map((data) => new Product(
      data,
      categoryNames.get(data.CategoryID) ?? 'Unknown',
      supplierNames.get(data.SupplierID) ?? 'Unknown',
    ));

    categories.forEach((c) => categorySelect.add(new Option(c.CategoryName, c.CategoryID)));

    render();
    message.hidden = true;
    document.querySelector('#content').hidden = false;
  } catch (error) {
    console.error(error);
    message.textContent = 'We could not load the products. Please check your connection and reload the page.';
    message.classList.add('error');
  }
}

searchInput.addEventListener('input', render);
categorySelect.addEventListener('change', render);
sortSelect.addEventListener('change', render);

init();
