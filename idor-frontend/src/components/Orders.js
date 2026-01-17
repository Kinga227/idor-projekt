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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Stack,
  Grid,
} from "@mui/material";
import {
  ExpandMore,
  ArrowBack,
  History,
  LocalShipping,
  CalendarMonth,
  Receipt,
} from "@mui/icons-material";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/cart/my-orders");
        setOrders(response.data);
      } catch (err) {
        console.error("Error fetching orders", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ bgcolor: "#f8f9fa", minHeight: "100vh", py: 5 }}>
      <Container maxWidth="md">
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/")}
          sx={{ mb: 3 }}
        >
          Back to Shop
        </Button>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
          <History fontSize="large" color="primary" />
          <Typography variant="h4" fontWeight="800">
            My Order History
          </Typography>
        </Box>

        {orders.length === 0 ? (
          <Paper sx={{ p: 5, textAlign: "center", borderRadius: 4 }}>
            <Typography variant="h6" color="text.secondary">
              You haven't placed any orders yet.
            </Typography>
            <Button
              variant="outlined"
              onClick={() => navigate("/")}
              sx={{ mt: 2, borderRadius: 2 }}
            >
              Start Shopping
            </Button>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {orders.map((order) => (
              <Accordion
                key={order.id}
                sx={{
                  borderRadius: "12px !important",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                  "&:before": { display: "none" },
                }}
              >
                <AccordionSummary expandMoreIcon={<ExpandMore />}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      pr: 2,
                    }}
                  >
                    <Box>
                      <Typography fontWeight="700">
                        Order #{order.id}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <CalendarMonth sx={{ fontSize: 14 }} />
                        {order.orderDate
                          ? new Date(order.orderDate).toLocaleString()
                          : "N/A"}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${order.totalAmount} RON`}
                      color="primary"
                      variant="outlined"
                      sx={{ fontWeight: "bold" }}
                    />
                  </Box>
                </AccordionSummary>

                <AccordionDetails
                  sx={{ bgcolor: "#fff", borderTop: "1px solid #eee" }}
                >
                  <Grid container spacing={2} sx={{ mb: 2, mt: 1 }}>
                    <Grid item xs={12} sm={6}>
                      <Typography
                        variant="subtitle2"
                        color="primary"
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 1,
                        }}
                      >
                        <LocalShipping fontSize="small" /> SHIPPING ADDRESS
                      </Typography>
                      <Typography variant="body2" fontWeight="600">
                        {order.fullName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {order.address}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography
                        variant="subtitle2"
                        color="primary"
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 1,
                        }}
                      >
                        <Receipt fontSize="small" /> ORDER ITEMS
                      </Typography>
                      <List disablePadding>
                        {order.orderDetails &&
                          order.orderDetails.map((detail, index) => (
                            <ListItem
                              key={index}
                              disableGutters
                              sx={{ py: 0.5 }}
                            >
                              <ListItemText
                                primary={detail}
                                primaryTypographyProps={{
                                  variant: "body2",
                                  fontSize: "0.85rem",
                                }}
                              />
                            </ListItem>
                          ))}
                      </List>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 2 }} />

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      alignItems: "center",
                    }}
                  >
                    <Typography variant="body1" fontWeight="700">
                      Total Amount Paid:
                      <Box
                        component="span"
                        sx={{ color: "primary.main", ml: 1 }}
                      >
                        {order.totalAmount} RON
                      </Box>
                    </Typography>
                  </Box>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        )}
      </Container>
    </Box>
  );
};

export default Orders;
