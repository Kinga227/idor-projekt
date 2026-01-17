import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import {
  Container,
  Box,
  Typography,
  Button,
  Divider,
  Card,
  CardContent,
  Alert,
  AppBar,
  Toolbar,
  IconButton,
  Badge,
  TextField,
  CircularProgress,
  Avatar,
  Tooltip,
} from "@mui/material";
import {
  ShoppingCart,
  ReceiptLong,
  Logout,
  AdminPanelSettings,
  AddShoppingCart,
  Storefront,
} from "@mui/icons-material";

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState({ text: "", severity: "info" });
  const [products, setProducts] = useState([]);
  const [selectedQuantities, setSelectedQuantities] = useState({});
  const [cartCount, setCartCount] = useState(0);

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (err) {
      console.error("Error reloading products", err);
    }
  };

  const fetchCartCount = async () => {
    try {
      const res = await api.get("/cart");
      const totalItems = res.data.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(totalItems);
    } catch (err) {
      console.error("Error fetching cart count", err);
    }
  };

  useEffect(() => {
    const checkUserAndData = async () => {
      try {
        const userRes = await api.get("/users/me");
        setUser(userRes.data);
        await fetchProducts();
        await fetchCartCount();
      } catch (err) {
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    checkUserAndData();
  }, [navigate]);

  const showStatus = (text, severity) => {
    setStatusMsg({ text, severity });
    setTimeout(() => setStatusMsg({ text: "", severity: "info" }), 5000);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  const handleQuantityChange = (productId, value, maxStock) => {
    if (value === "") {
      setSelectedQuantities({ ...selectedQuantities, [productId]: "" });
      return;
    }
    const val = parseInt(value);
    if (isNaN(val)) return;
    const sanitizedVal = Math.max(1, Math.min(val, maxStock));
    setSelectedQuantities({ ...selectedQuantities, [productId]: sanitizedVal });
  };

  const handleAddToCart = async (product) => {
    const qty = selectedQuantities[product.id] || 1;
    if (product.stock < qty) {
      showStatus("Insufficient stock!", "error");
      return;
    }
    try {
      await api.post(`/cart/add/${product.id}/${qty}`);
      showStatus(`${qty} item(s) added to cart!`, "success");
      await fetchCartCount();
      await fetchProducts();
    } catch (err) {
      showStatus(err.response?.data || "Failed to add to cart.", "error");
      await fetchProducts();
    }
  };

  if (loading)
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8f9fa", pb: 8 }}>
      <AppBar
        position="sticky"
        sx={{
          background: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(10px)",
          color: "#333",
          boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
        }}
      >
        <Toolbar>
          <Storefront sx={{ mr: 2, color: "primary.main" }} />
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
            MiniShop
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            {user?.admin && (
              <Tooltip title="Admin Dashboard">
                <IconButton color="error" onClick={() => navigate("/admin")}>
                  <AdminPanelSettings />
                </IconButton>
              </Tooltip>
            )}
            <Button
              startIcon={<ReceiptLong />}
              onClick={() => navigate("/orders")}
              sx={{ display: { xs: "none", sm: "flex" } }}
            >
              My Orders
            </Button>
            <IconButton color="primary" onClick={() => navigate("/cart")}>
              <Badge
                badgeContent={cartCount}
                color="error"
                invisible={cartCount === 0}
              >
                <ShoppingCart />
              </Badge>
            </IconButton>
            <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: "secondary.main",
                fontSize: "0.9rem",
              }}
            >
              {user?.username[0].toUpperCase()}
            </Avatar>
            <IconButton onClick={handleLogout} size="small">
              <Logout fontSize="small" />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4 }}>
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight="800">
            Hello, {user?.fullName}! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            What would you like to buy today?
          </Typography>
        </Box>

        {statusMsg.text && (
          <Alert
            severity={statusMsg.severity}
            variant="filled"
            sx={{ mb: 3, borderRadius: 3 }}
          >
            {statusMsg.text}
          </Alert>
        )}

        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
          Available Products
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
              lg: "repeat(5, 1fr)",
            },
            gap: 3,
          }}
        >
          {products.map((product) => (
            <Box>
              <Card
                sx={{
                  height: 330,
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 2,
                }}
              >
                <CardContent
                  sx={{
                    flex: "1 1 auto",
                    padding: 2,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 700,
                      lineHeight: "1.2em",
                      height: "2.4em",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {product.name}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 0.5,
                      lineHeight: "1.25em",
                      height: "3.75em",
                      overflow: "hidden",
                      wordBreak: "break-word",
                    }}
                  >
                    {product.description}
                  </Typography>

                  <Box
                    sx={{
                      mt: "auto",
                      pt: 1,
                      height: 64,
                      borderTop: "1px solid #eee",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography
                        variant="h5"
                        color="primary.main"
                        fontWeight="800"
                      >
                        {Number(product.price).toFixed(2)}{" "}
                        <small style={{ fontSize: "0.8rem" }}>RON</small>
                      </Typography>

                      <Box sx={{ textAlign: "right" }}>
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: "bold",
                            color:
                              product.stock > 0 ? "success.main" : "error.main",
                            display: "block",
                          }}
                        >
                          {product.stock > 0 ? "IN STOCK" : "OUT OF STOCK"}
                        </Typography>
                        <Typography variant="body2" fontWeight="600">
                          {product.stock} pcs
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </CardContent>

                <Divider />
                <Box sx={{ p: 1.5, bgcolor: "rgba(0,0,0,0.01)" }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 2,
                    }}
                  >
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      Quantity:
                    </Typography>
                    <TextField
                      type="number"
                      size="small"
                      disabled={product.stock <= 0}
                      value={selectedQuantities[product.id] ?? 1}
                      onChange={(e) =>
                        handleQuantityChange(
                          product.id,
                          e.target.value,
                          product.stock
                        )
                      }
                      sx={{
                        width: 55,
                        "& .MuiOutlinedInput-root": { borderRadius: 2 },
                      }}
                    />
                  </Box>
                  <Button
                    fullWidth
                    variant="contained"
                    disabled={product.stock <= 0}
                    startIcon={<AddShoppingCart />}
                    onClick={() => handleAddToCart(product)}
                    color="success"
                    sx={{
                      borderRadius: 2,
                      fontWeight: "bold",
                      textTransform: "none",
                    }}
                  >
                    {product.stock > 0 ? "Add to Cart" : "Sold Out"}
                  </Button>
                </Box>
              </Card>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
