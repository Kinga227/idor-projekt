import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActions,
  Alert,
  IconButton,
  Divider,
  Chip,
} from "@mui/material";
import {
  ArrowBack,
  Inventory,
  ShoppingCart,
  Delete,
  Edit,
  AddCircleOutline,
  Refresh,
} from "@mui/icons-material";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [view, setView] = useState(0);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ text: "", severity: "info" });
  const [editingId, setEditingId] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
  });
  const [errors, setErrors] = useState({});

  const fetchOrders = async () => {
    try {
      const res = await api.get("/admin/orders");
      setOrders(res.data.sort((a, b) => b.id - a.id));
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchOrders(), fetchProducts()]);
      setLoading(false);
    };
    loadData();
  }, []);

  const showStatus = (text, severity) => {
    setStatusMsg({ text, severity });
    setTimeout(() => setStatusMsg({ text: "", severity: "info" }), 5000);
  };

  const validateForm = () => {
    let tempErrors = {};
    if (!newProduct.name.trim()) tempErrors.name = "Product name required!";
    if (newProduct.price <= 0) tempErrors.price = "Invalid price!";
    if (newProduct.stock < 0) tempErrors.stock = "Invalid stock!";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const dataToSend = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock),
      };
      if (editingId) {
        await api.put(`/products/${editingId}`, dataToSend);
        showStatus("Product updated successfully!", "success");
      } else {
        await api.post("/products", dataToSend);
        showStatus("New product added!", "success");
      }
      setEditingId(null);
      setNewProduct({ name: "", description: "", price: "", stock: "" });
      fetchProducts();
    } catch (err) {
      showStatus("Operation failed!", "error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      showStatus("Product removed", "warning");
      fetchProducts();
    } catch (err) {
      showStatus("Delete failed", "error");
    }
  };

  if (loading)
    return <Typography sx={{ p: 4 }}>Loading Management Tools...</Typography>;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6f8", pb: 10 }}>
      <Paper elevation={2} sx={{ borderRadius: 0, mb: 4, bgcolor: "white" }}>
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              py: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <IconButton onClick={() => navigate("/")} color="primary">
                <ArrowBack />
              </IconButton>
              <Typography variant="h5" fontWeight="700">
                Admin Panel
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<Refresh />}
              onClick={() => window.location.reload()}
            >
              Refresh Data
            </Button>
          </Box>
          <Tabs
            value={view}
            onChange={(e, newValue) => setView(newValue)}
            sx={{ px: 2 }}
          >
            <Tab
              icon={<ShoppingCart fontSize="small" />}
              iconPosition="start"
              label="Orders"
            />
            <Tab
              icon={<Inventory fontSize="small" />}
              iconPosition="start"
              label="Inventory"
            />
          </Tabs>
        </Container>
      </Paper>

      <Container maxWidth="lg">
        {statusMsg.text && (
          <Alert severity={statusMsg.severity} sx={{ mb: 3, borderRadius: 2 }}>
            {statusMsg.text}
          </Alert>
        )}

        {view === 0 && (
          <TableContainer
            component={Paper}
            sx={{ borderRadius: 3, overflow: "hidden" }}
          >
            <Table>
              <TableHead sx={{ bgcolor: "#f8f9fa" }}>
                <TableRow>
                  <TableCell>
                    <strong>ID</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Customer</strong>
                  </TableCell>
                  <TableCell>
                    <strong>Order Details</strong>
                  </TableCell>
                  <TableCell align="right">
                    <strong>Total</strong>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((o) => (
                  <TableRow key={o.id} hover>
                    <TableCell>#{o.id}</TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="600">
                        {o.fullName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {o.phoneNumber}
                      </Typography>
                    </TableCell>
                    <TableCell>{o.orderDetails.join(", ")}</TableCell>
                    <TableCell align="right">
                      <Chip
                        label={`${o.totalAmount} RON`}
                        color="primary"
                        variant="outlined"
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {view === 1 && (
          <Grid container spacing={4}>
            <Grid>
              <Paper
                sx={{ p: 3, borderRadius: 3, position: "sticky", top: 20 }}
              >
                <Typography variant="h6" gutterBottom fontWeight="600">
                  {editingId ? "Edit Product" : "Add New Product"}
                </Typography>
                <Box component="form" onSubmit={handleSaveProduct}>
                  <TextField
                    fullWidth
                    label="Product Name"
                    name="name"
                    margin="normal"
                    value={newProduct.name}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, name: e.target.value })
                    }
                    error={!!errors.name}
                    helperText={errors.name}
                  />
                  <TextField
                    fullWidth
                    label="Description"
                    multiline
                    rows={2}
                    margin="normal"
                    value={newProduct.description}
                    onChange={(e) =>
                      setNewProduct({
                        ...newProduct,
                        description: e.target.value,
                      })
                    }
                  />
                  <Box sx={{ display: "flex", gap: 2 }}>
                    <TextField
                      label="Price"
                      type="number"
                      margin="normal"
                      value={newProduct.price}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, price: e.target.value })
                      }
                    />
                    <TextField
                      label="Stock"
                      type="number"
                      margin="normal"
                      value={newProduct.stock}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, stock: e.target.value })
                      }
                    />
                  </Box>
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    sx={{ mt: 3, py: 1.5, borderRadius: 2 }}
                    startIcon={editingId ? <Edit /> : <AddCircleOutline />}
                  >
                    {editingId ? "Update Product" : "Add Product"}
                  </Button>
                  {editingId && (
                    <Button
                      fullWidth
                      variant="text"
                      color="inherit"
                      sx={{ mt: 1 }}
                      onClick={() => {
                        setEditingId(null);
                        setNewProduct({
                          name: "",
                          description: "",
                          price: "",
                          stock: "",
                        });
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </Box>
              </Paper>
            </Grid>

            <Grid>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    md: "repeat(3, 1fr)",
                    lg: "repeat(4, 1fr)",
                    xl: "repeat(5, 1fr)",
                  },
                  gap: 2,
                }}
              >
                {products.map((p) => (
                  <Card
                    variant="outlined"
                    sx={{
                      borderRadius: 4,
                      transition: "transform 0.2s, box-shadow 0.2s",
                      "&:hover": {
                        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                        transform: "translateY(-4px)",
                      },
                      bgcolor: "rgba(255, 255, 255, 0.8)",
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    <CardContent
                      sx={{
                        flex: "1 1 auto",
                        display: "flex",
                        flexDirection: "column",
                        pb: 1,
                      }}
                    >
                      <Box sx={{ mb: 1 }}>
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 700, lineHeight: 1.2 }}
                        >
                          {p.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {p.description || "No description provided."}
                        </Typography>
                      </Box>

                      <Box sx={{ mt: "auto" }}>
                        <Box>
                          <Typography
                            variant="h5"
                            color="primary"
                            sx={{ fontWeight: 800 }}
                          >
                            {p.price}{" "}
                            <small style={{ fontSize: "0.8rem" }}>RON</small>
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: "right" }}>
                          <Typography
                            variant="caption"
                            sx={{
                              display: "block",
                              fontWeight: "bold",
                              color:
                                p.stock > 0 ? "success.main" : "error.main",
                              textTransform: "uppercase",
                              fontSize: "0.7rem",
                            }}
                          >
                            {p.stock > 0 ? "In Stock" : "Out of Stock"}
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {p.stock} pcs
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>

                    <Divider sx={{ borderStyle: "dashed" }} />

                    <CardActions
                      sx={{
                        justifyContent: "space-around",
                        py: 1,
                        bgcolor: "rgba(0, 0, 0, 0.02)",
                      }}
                    >
                      <IconButton
                        onClick={() => {
                          setEditingId(p.id);
                          setNewProduct(p);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        sx={{
                          color: "primary.main",
                          "&:hover": {
                            bgcolor: "primary.light",
                            color: "white",
                          },
                        }}
                      >
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(p.id)}
                        sx={{
                          color: "error.main",
                          "&:hover": {
                            bgcolor: "error.light",
                            color: "white",
                          },
                        }}
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </CardActions>
                  </Card>
                ))}
              </Box>
            </Grid>
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default AdminDashboard;
