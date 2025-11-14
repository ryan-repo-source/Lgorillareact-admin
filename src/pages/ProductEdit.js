import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import CombinationManager from '../components/CombinationManager';
import api from '../helpers/api';

const ProductEdit = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/admin/products/${id}`);
      setProduct(response.data.data);
    } catch (error) {
      console.error('Error fetching product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCombinationSaved = (combination) => {
    console.log('Combination saved:', combination);
    // Optionally refresh product data
    fetchProduct();
  };

  if (loading) {
    return <div className="text-center p-4">Loading...</div>;
  }

  if (!product) {
    return <div className="alert alert-danger">Product not found</div>;
  }

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h4>Edit Product: {product.name}</h4>
            </div>
            <div className="card-body">
              
              {/* Basic Product Form */}
              <div className="row mb-4">
                <div className="col-md-6">
                  <label className="form-label">Product Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={product.name}
                    readOnly 
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Price</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={product.selling_price}
                    readOnly 
                  />
                </div>
              </div>

              {/* Combination Manager */}
              {product.variants && product.variants.length >= 2 && (
                <CombinationManager
                  productId={product.id}
                  variants={product.variants}
                  onCombinationSaved={handleCombinationSaved}
                />
              )}

              {product.variants && product.variants.length < 2 && (
                <div className="alert alert-info">
                  <i className="fas fa-info-circle me-2"></i>
                  This product needs at least 2 variants to create combinations.
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductEdit;