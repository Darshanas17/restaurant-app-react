import {useState, useEffect} from 'react'

import Header from '../Header'
import DishItem from '../DishItem'

import './index.css'

const Home = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [categories, setCategories] = useState([])
  const [activeCategoryId, setActiveCategoryId] = useState('')
  const [cartItems, setCartItems] = useState([])
  const [fectedData, setFectedData] = useState([])

  // Add item to cart
  const addItemToCart = dish => {
    const exists = cartItems.find(item => item.dishId === dish.dishId)
    if (exists) {
      setCartItems(prev =>
        prev.map(item =>
          item.dishId === dish.dishId
            ? {...item, quantity: item.quantity + 1}
            : item,
        ),
      )
    } else {
      setCartItems(prev => [...prev, {...dish, quantity: 1}])
    }
  }

  // Remove item from cart
  const removeItemFromCart = dish => {
    setCartItems(prev =>
      prev
        .map(item =>
          item.dishId === dish.dishId
            ? {...item, quantity: item.quantity - 1}
            : item,
        )
        .filter(item => item.quantity > 0),
    )
  }

  // Transform API data
  const getUpdatedData = tableMenuList =>
    tableMenuList.map(eachMenu => ({
      menuCategory: eachMenu.menu_category,
      menuCategoryId: eachMenu.menu_category_id,
      menuCategoryImage: eachMenu.menu_category_image,
      categoryDishes: eachMenu.category_dishes.map(eachDish => ({
        dishId: eachDish.dish_id,
        dishName: eachDish.dish_name,
        dishPrice: eachDish.dish_price,
        dishImage: eachDish.dish_image,
        dishCurrency: eachDish.dish_currency,
        dishCalories: eachDish.dish_calories,
        dishDescription: eachDish.dish_description,
        dishAvailability: eachDish.dish_Availability,
        dishType: eachDish.dish_Type,
        addonCat: eachDish.addonCat,
      })),
    }))

  // Fetch API
  const fetchRestaurantApi = async () => {
    try {
      const api =
        'https://apis2.ccbp.in/restaurant-app/restaurant-menu-list-details'
      const res = await fetch(api)
      const data = await res.json()
      setFectedData(data)
      if (data && data[0]?.table_menu_list) {
        const updatedData = getUpdatedData(data[0].table_menu_list)
        setCategories(updatedData)
        if (updatedData.length > 0)
          setActiveCategoryId(updatedData[0].menuCategoryId)
      }
    } catch (error) {
      console.error('Error fetching API:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRestaurantApi()
  }, [])

  // Update active category
  const onUpdateActiveCategory = menuCategoryId =>
    setActiveCategoryId(menuCategoryId)

  // Render tabs dynamically
  const renderTabMenuList = () =>
    categories.map(category => (
      <li
        key={category.menuCategoryId}
        className="nav-item"
        onClick={() => onUpdateActiveCategory(category.menuCategoryId)}
      >
        <button
          type="button"
          className={`btn me-2 ${
            category.menuCategoryId === activeCategoryId
              ? 'btn-primary'
              : 'btn-outline-primary'
          }`}
        >
          {category.menuCategory}
        </button>
      </li>
    ))

  // Render dishes for active category
  const renderDishes = () => {
    const activeCategory = categories.find(
      category => category.menuCategoryId === activeCategoryId,
    )

    if (!activeCategory) return null

    return (
      <ul className="m-0 d-flex flex-column dishes-list-container">
        {activeCategory.categoryDishes.map(dish => (
          <DishItem
            key={dish.dishId}
            dishDetails={dish}
            cartItems={cartItems}
            addItemToCart={addItemToCart}
            removeItemFromCart={removeItemFromCart}
          />
        ))}
      </ul>
    )
  }

  const renderSpinner = () => (
    <div className="spinner-container">
      <div className="spinner-border" role="status" />
    </div>
  )

  return isLoading ? (
    renderSpinner()
  ) : (
    <div className="home-background">
      <Header cartItems={cartItems} fectedData={fectedData} />
      <ul className="nav m-0 ps-0 mb-3">{renderTabMenuList()}</ul>
      {renderDishes()}
    </div>
  )
}

export default Home
