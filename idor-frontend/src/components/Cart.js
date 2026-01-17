import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Divider,
  Grid,
  List,
  ListItem,
  IconButton,
  TextField,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  InputAdornment,
  Stack,
  useMediaQuery,
} from "@mui/material";
import {
  ArrowBack,
  DeleteOutline,
  AddCircleOutline,
  RemoveCircleOutline,
  ShoppingBag,
  LocalShipping,
  AccountCircle,
  Phone,
} from "@mui/icons-material";

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shippingData, setShippingData] = useState({
    fullName: "",
    address: "",
    phoneNumber: "",
  });
  const [errors, setErrors] = useState({});
  const [statusMsg, setStatusMsg] = useState({ text: "", severity: "info" });

  const navigate = useNavigate();
  const isMobile = useMediaQuery("(max-width:900px)");

  const fetchCart = async () => {
    try {
      const res = await api.get("/cart");
      setCartItems(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const validate = () => {
    let temp = {};
    if (shippingData.fullName.trim().length < 3)
      temp.fullName = "Full name is required";
    if (shippingData.address.trim().length < 5)
      temp.address = "Valid address required";
    if (!/^(\+?[0-9]{7,15})$/.test(shippingData.phoneNumber))
      temp.phoneNumber = "Invalid phone number";
    setErrors(temp);
    return Object.keys(temp).length === 0;
  };

  const handleUpdateQuantity = async (id, delta, qty) => {
    if (delta === -1 && qty <= 1) return;
    try {
      await api.put(`/cart/update/${id}/${delta}`);
      fetchCart();
    } catch {
      setStatusMsg({ text: "Stock limit reached!", severity: "error" });
    }
  };

  const handleRemove = async (id) => {
    await api.delete(`/cart/remove/${id}`);
    fetchCart();
    setStatusMsg({ text: "Item removed", severity: "warning" });
  };

  const totalSum = cartItems.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0,
  );

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await api.post("/cart/checkout", {
        fullName: shippingData.fullName,
        address: shippingData.address,
        phoneNumber: shippingData.phoneNumber,
      });
      setStatusMsg({ text: "Order placed!", severity: "success" });
      setTimeout(() => navigate("/orders"), 1500);
    } catch {
      setStatusMsg({ text: "Checkout failed", severity: "error" });
    }
  };

  if (loading)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ bgcolor: "#f4f6f8", minHeight: "100vh", py: 5 }}>
      <Container maxWidth="xl">
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/")}
          sx={{ mb: 3 }}
        >
          Back to Shop
        </Button>

        <Grid
          container
          spacing={4}
          wrap={isMobile ? "wrap" : "nowrap"}
          alignItems="flex-start"
        >
          <Grid item xs sx={{ flexGrow: 1 }}>
            <Typography variant="h4" fontWeight="800" gutterBottom>
              Your Shopping Cart <ShoppingBag sx={{ ml: 1 }} />
            </Typography>

            {statusMsg.text && (
              <Alert severity={statusMsg.severity} sx={{ mb: 3 }}>
                {statusMsg.text}
              </Alert>
            )}

            <Paper sx={{ borderRadius: 4 }}>
              <List disablePadding>
                {cartItems.map((item, index) => (
                  <Box key={item.id}>
                    <ListItem
                      sx={{
                        py: 3,
                        px: 3,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 3,
                      }}
                    >
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography fontWeight="700" noWrap>
                          {item.product.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.product.description}
                        </Typography>
                      </Box>

                      <Box
                        sx={{
                          width: 240,
                          flexShrink: 0,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: 1.5,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              border: "1px solid #ddd",
                              borderRadius: 2,
                              px: 1,
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleUpdateQuantity(item.id, -1, item.quantity)
                              }
                            >
                              <RemoveCircleOutline fontSize="small" />
                            </IconButton>

                            <Typography
                              sx={{
                                mx: 2,
                                fontWeight: "bold",
                                minWidth: 24,
                                textAlign: "center",
                              }}
                            >
                              {item.quantity}
                            </Typography>

                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() =>
                                handleUpdateQuantity(item.id, 1, item.quantity)
                              }
                            >
                              <AddCircleOutline fontSize="small" />
                            </IconButton>
                          </Box>

                          <IconButton
                            color="error"
                            onClick={() => handleRemove(item.id)}
                            sx={{ border: "1px solid #ffcdd2" }}
                          >
                            <DeleteOutline />
                          </IconButton>
                        </Box>

                        <Typography fontWeight="800" noWrap>
                          {(
                            item.product.price * item.quantity
                          ).toLocaleString()}{" "}
                          RON
                        </Typography>
                      </Box>
                    </ListItem>

                    {index < cartItems.length - 1 && <Divider />}
                  </Box>
                ))}
              </List>
            </Paper>
          </Grid>

          <Grid
            item
            sx={{
              width: isMobile ? "100%" : 420,
              flexShrink: 0,
            }}
          >
            <Box sx={{ position: "sticky", top: 20 }}>
              <Card sx={{ borderRadius: 4 }}>
                <CardContent>
                  <Typography variant="h5" fontWeight="800">
                    Summary
                  </Typography>

                  <Stack spacing={2} my={3}>
                    <Box
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography color="text.secondary">Items</Typography>
                      <Typography fontWeight="700">{totalSum} RON</Typography>
                    </Box>

                    <Box
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography color="text.secondary">Shipping</Typography>
                      <Typography fontWeight="700" color="success.main">
                        FREE
                      </Typography>
                    </Box>

                    <Divider />

                    <Box
                      sx={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <Typography variant="h6" fontWeight="900">
                        Total
                      </Typography>
                      <Typography variant="h6" fontWeight="900" color="primary">
                        {totalSum} RON
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack spacing={2}>
                    <TextField
                      label="Full Name"
                      error={!!errors.fullName}
                      helperText={errors.fullName}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AccountCircle />
                          </InputAdornment>
                        ),
                      }}
                      onChange={(e) =>
                        setShippingData({
                          ...shippingData,
                          fullName: e.target.value,
                        })
                      }
                    />

                    <TextField
                      label="Address"
                      multiline
                      rows={2}
                      error={!!errors.address}
                      helperText={errors.address}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocalShipping />
                          </InputAdornment>
                        ),
                      }}
                      onChange={(e) =>
                        setShippingData({
                          ...shippingData,
                          address: e.target.value,
                        })
                      }
                    />

                    <TextField
                      label="Phone"
                      error={!!errors.phoneNumber}
                      helperText={errors.phoneNumber}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Phone />
                          </InputAdornment>
                        ),
                      }}
                      onChange={(e) =>
                        setShippingData({
                          ...shippingData,
                          phoneNumber: e.target.value,
                        })
                      }
                    />

                    <Button
                      variant="contained"
                      color="success"
                      size="large"
                      onClick={handleOrder}
                    >
                      PLACE ORDER
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default Cart;
