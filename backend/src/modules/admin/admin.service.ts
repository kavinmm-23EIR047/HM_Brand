import prisma from '../../shared/database/prisma';

export class AdminService {
  async getDashboardMetrics() {
    const [totalProducts, totalCategories, totalOrders, totalUsers, totalRevenueResult, recentOrders] = await Promise.all([
      prisma.product.count({ where: { deletedAt: null } }),
      prisma.category.count({ where: { deletedAt: null } }),
      prisma.order.count(),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { paymentStatus: 'COMPLETED' },
      }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),
    ]);

    return {
      totalProducts,
      totalCategories,
      totalOrders,
      totalUsers,
      totalRevenue: totalRevenueResult._sum.totalAmount || 0,
      recentOrders,
    };
  }

  async getAuditLogs(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [items, totalItems] = await Promise.all([
      prisma.adminAuditLog.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          admin: {
            select: { id: true, fullName: true, email: true },
          },
        },
      }),
      prisma.adminAuditLog.count(),
    ]);

    const totalPages = Math.ceil(totalItems / limit);
    return {
      items,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  /**
   * Returns all customers (registered users + unlinked guest order emails merged cleanly)
   * along with saved addresses, totals, and itemized order history.
   */
  async getCustomers() {
    const [users, orders] = await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          createdAt: true,
          addresses: {
            orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
            select: {
              id: true,
              recipientName: true,
              phone: true,
              street: true,
              city: true,
              state: true,
              postalCode: true,
              isDefault: true,
            },
          },
        },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        include: { items: true },
      }),
    ]);

    const parseAddressName = (raw: any): { name?: string; phone?: string; addressLine?: string } => {
      if (!raw) return {};
      let obj = raw;
      if (typeof raw === 'string') {
        try {
          obj = JSON.parse(raw);
        } catch {
          return { addressLine: raw };
        }
      }
      const line = [obj.street || obj.addressLine1, obj.city, obj.state, obj.postalCode || obj.pincode]
        .filter(Boolean)
        .join(', ');
      return {
        name: obj.recipientName || obj.fullName || obj.name || undefined,
        phone: obj.phone || undefined,
        addressLine: line || undefined,
      };
    };

    const customerMap = new Map<string, any>();
    const emailToKey = new Map<string, string>();

    for (const u of users) {
      const emailNorm = (u.email || '').toLowerCase().trim();
      const entry = {
        id: u.id,
        isRegistered: true,
        fullName: u.fullName || emailNorm || 'Customer',
        email: u.email,
        phone: u.phone || u.addresses?.[0]?.phone || '',
        role: u.role,
        createdAt: u.createdAt,
        addresses: u.addresses || [],
        orders: [] as any[],
        ordersCount: 0,
        totalSpent: 0,
        paidOrdersCount: 0,
        lastOrderAt: null as Date | null,
      };
      customerMap.set(u.id, entry);
      if (emailNorm) emailToKey.set(emailNorm, u.id);
    }

    for (const ord of orders) {
      const emailNorm = (ord.customerEmail || '').toLowerCase().trim();
      const parsedAddr = parseAddressName(ord.shippingAddress);
      let key: string | undefined;

      if (ord.userId && customerMap.has(ord.userId)) {
        key = ord.userId;
      } else if (emailNorm && emailToKey.has(emailNorm)) {
        key = emailToKey.get(emailNorm);
      } else {
        key = `guest:${emailNorm || ord.id}`;
        if (!customerMap.has(key)) {
          customerMap.set(key, {
            id: key,
            isRegistered: false,
            fullName: parsedAddr.name || ord.customerEmail || 'Guest Customer',
            email: ord.customerEmail || '',
            phone: ord.customerPhone || parsedAddr.phone || '',
            role: 'GUEST',
            createdAt: ord.createdAt,
            addresses: [],
            orders: [] as any[],
            ordersCount: 0,
            totalSpent: 0,
            paidOrdersCount: 0,
            lastOrderAt: null as Date | null,
          });
          if (emailNorm) emailToKey.set(emailNorm, key);
        }
      }

      const target = customerMap.get(key!);
      if (!target) continue;

      if (!target.phone && (ord.customerPhone || parsedAddr.phone)) {
        target.phone = ord.customerPhone || parsedAddr.phone || '';
      }

      target.orders.push({
        id: ord.id,
        orderNumber: ord.orderNumber,
        createdAt: ord.createdAt,
        status: ord.status,
        paymentStatus: ord.paymentStatus,
        paymentMethod: ord.paymentMethod,
        razorpayPaymentId: ord.razorpayPaymentId,
        subtotal: Number(ord.subtotal || 0),
        discountAmount: Number(ord.discountAmount || 0),
        shippingCost: Number(ord.shippingCost || 0),
        totalAmount: Number(ord.totalAmount || 0),
        shippingAddress: ord.shippingAddress,
        addressLine: parsedAddr.addressLine || '',
        customerEmail: ord.customerEmail,
        customerPhone: ord.customerPhone,
        items: (ord.items || []).map((item: any) => ({
          id: item.id,
          productId: item.productId,
          productNameSnapshot: item.productNameSnapshot,
          skuSnapshot: item.skuSnapshot,
          unitPriceSnapshot: Number(item.unitPriceSnapshot || 0),
          quantity: item.quantity,
          totalPrice: Number(item.totalPrice || 0),
          imageUrlSnapshot: item.imageUrlSnapshot,
        })),
      });

      target.ordersCount += 1;
      if (String(ord.paymentStatus).toUpperCase() === 'COMPLETED') {
        target.paidOrdersCount += 1;
        target.totalSpent += Number(ord.totalAmount || 0);
      }
      if (!target.lastOrderAt || new Date(ord.createdAt) > new Date(target.lastOrderAt)) {
        target.lastOrderAt = ord.createdAt;
      }
    }

    return Array.from(customerMap.values()).sort((a, b) => {
      const aTime = a.lastOrderAt ? new Date(a.lastOrderAt).getTime() : new Date(a.createdAt).getTime();
      const bTime = b.lastOrderAt ? new Date(b.lastOrderAt).getTime() : new Date(b.createdAt).getTime();
      return bTime - aTime;
    });
  }
}

export const adminService = new AdminService();
